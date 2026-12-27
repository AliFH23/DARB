import { beforeAll, describe, expect, it } from 'vitest';
import request from 'supertest';
import app from '../src/app.js';
import { loginAs, resetDatabase } from './helpers.js';

let lina;
let rami;
let omar;
let sami;

beforeAll(async () => {
  resetDatabase();
  [lina, rami, omar, sami] = await Promise.all([
    loginAs('lina@darb.jo'),
    loginAs('rami@darb.jo'),
    loginAs('omar@darb.jo'),
    loginAs('sami@darb.jo'),
  ]);
});

describe('input tampering', () => {
  it('rejects a negative bid amount', async () => {
    const res = await sami.post('/api/shipments/2/bids').send({ amount: -1, truckId: 3 });

    expect(res.status).toBe(400);
  });

  it('rejects SQL injection in the login email', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: "' OR '1'='1", password: 'anything' });

    expect(res.status).toBe(400);
  });

  it('treats SQL injection in search as plain text', async () => {
    const res = await sami.get('/api/shipments/open').query({ search: "' OR 1=1 --" });

    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(0);
  });

  it('ignores fields the client is not allowed to set (mass assignment)', async () => {
    const res = await lina.patch('/api/shipments/1').send({
      title: 'Frozen fish cartons, updated',
      status: 'delivered',
      shipperId: 3,
    });

    expect(res.status).toBe(200);
    expect(res.body.data.status).toBe('pending');
    expect(res.body.data.shipper_id).toBe(2);
  });

  it('rejects a fake image disguised as a JPG', async () => {
    const res = await omar
      .post('/api/trucks')
      .field('categoryId', '4')
      .field('plateNumber', '10-77777')
      .field('capacityKg', '1000')
      .attach('image', Buffer.from('this is not an image'), {
        filename: 'truck.jpg',
        contentType: 'image/jpeg',
      });

    expect(res.status).toBe(400);
    expect(res.body.message).toBe('The uploaded file is not a valid image');
  });
});

describe('access control', () => {
  it('requires login for the admin API', async () => {
    const res = await request(app).get('/api/admin/stats');

    expect(res.status).toBe(401);
  });

  it('blocks a normal user from the admin API', async () => {
    const res = await lina.get('/api/admin/stats');

    expect(res.status).toBe(403);
  });

  it("blocks editing someone else's truck (IDOR)", async () => {
    const res = await omar.patch('/api/trucks/3').send({ model: 'Hacked' });

    expect(res.status).toBe(403);
  });

  it("blocks reading someone else's active shipment (IDOR)", async () => {
    const res = await omar.get('/api/shipments/4');

    expect(res.status).toBe(403);
  });
});

describe('request forgery and abuse', () => {
  it('blocks state-changing requests from another origin (CSRF)', async () => {
    const res = await lina.post('/api/auth/logout').set('Origin', 'https://evil.com');

    expect(res.status).toBe(403);
  });

  it('locks login after 5 failed attempts (rate limit)', async () => {
    const attempt = () =>
      request(app)
        .post('/api/auth/login')
        .set('x-test-rate-limit', 'on')
        .send({ email: 'admin@darb.jo', password: 'WrongPass1' });

    for (let i = 0; i < 5; i += 1) {
      expect((await attempt()).status).toBe(401);
    }

    expect((await attempt()).status).toBe(429);
  });
});

describe('bid acceptance and delivery code', () => {
  let bidId;
  let otp;

  it('creates a valid bid', async () => {
    const res = await sami
      .post('/api/shipments/2/bids')
      .send({ amount: 110, truckId: 3, note: 'Available tomorrow' });

    expect(res.status).toBe(201);
    bidId = res.body.data.id;
  });

  it('takes the price from the bid, not from the request body', async () => {
    const res = await rami.post(`/api/bids/${bidId}/accept`).send({ agreedPrice: 1, amount: 1 });

    expect(res.status).toBe(200);
    expect(res.body.data.agreed_price).toBe(110);
    expect(res.body.data.delivery_otp).toMatch(/^\d{4}$/);
    otp = res.body.data.delivery_otp;
  });

  it('rejects accepting the same shipment twice', async () => {
    const res = await rami.post(`/api/bids/${bidId}/accept`);

    expect(res.status).toBe(409);
  });

  it('hides the delivery code from the carrier', async () => {
    const res = await sami.get('/api/shipments/2');

    expect(res.status).toBe(200);
    expect(res.body.data).not.toHaveProperty('delivery_otp');
  });

  it('locks the delivery code after 5 wrong attempts', async () => {
    await sami.patch('/api/shipments/2/start').expect(200);
    const wrongOtp = otp === '0000' ? '1111' : '0000';

    for (let i = 0; i < 5; i += 1) {
      const res = await sami.post('/api/shipments/2/verify-delivery').send({ otp: wrongOtp });
      expect(res.status).toBe(400);
    }

    const locked = await sami.post('/api/shipments/2/verify-delivery').send({ otp });
    expect(locked.status).toBe(429);
  });
});