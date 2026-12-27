import { beforeAll, describe, expect, it } from 'vitest';
import request from 'supertest';
import app from '../src/app.js';
import { loginAs, resetDatabase } from './helpers.js';

let admin;
let lina;
let rami;
let omar;
let sami;

beforeAll(async () => {
  resetDatabase();
  admin = request.agent(app);
  await admin.post('/api/auth/login').send({ email: 'admin@darb.jo', password: 'Admin123!' }).expect(200);
  [lina, rami, omar, sami] = await Promise.all([
    loginAs('lina@darb.jo'),
    loginAs('rami@darb.jo'),
    loginAs('omar@darb.jo'),
    loginAs('sami@darb.jo'),
  ]);
});

describe('commission visibility', () => {
  it('shows the fee breakdown to the shipment owner', async () => {
    const res = await lina.get('/api/shipments/3');

    expect(res.body.data.agreed_price).toBe(400);
    expect(res.body.data.platform_fee).toBe(20);
    expect(res.body.data.carrier_payout).toBe(380);
  });

  it('shows the payout to the assigned carrier', async () => {
    const res = await omar.get('/api/shipments/3');

    expect(res.body.data.carrier_payout).toBe(380);
  });
});

describe('commission settings', () => {
  it('blocks a normal user from changing the rate', async () => {
    const res = await lina.patch('/api/admin/settings/commission').send({ commissionRate: 0 });

    expect(res.status).toBe(403);
  });

  it.each([[-1], [0.25], ['abc']])('rejects an invalid rate: %s', async (commissionRate) => {
    const res = await admin.patch('/api/admin/settings/commission').send({ commissionRate });

    expect(res.status).toBe(400);
  });

  it('lets the admin change the rate', async () => {
    const res = await admin.patch('/api/admin/settings/commission').send({ commissionRate: 0.1 });

    expect(res.status).toBe(200);
    expect(res.body.data.commissionRate).toBe(0.1);
  });

  it('applies the new rate to new deals only', async () => {
    const bid = await sami.post('/api/shipments/2/bids').send({ amount: 120, truckId: 3 });
    const accepted = await rami.post(`/api/bids/${bid.body.data.id}/accept`);

    expect(accepted.body.data.commission_rate).toBe(0.1);
    expect(accepted.body.data.platform_fee).toBe(12);
    expect(accepted.body.data.carrier_payout).toBe(108);

    const oldDeal = await lina.get('/api/shipments/3');
    expect(oldDeal.body.data.platform_fee).toBe(20);
  });
});