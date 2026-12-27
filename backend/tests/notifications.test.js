import { beforeAll, describe, expect, it } from 'vitest';
import request from 'supertest';
import app from '../src/app.js';
import { loginAs, resetDatabase } from './helpers.js';

let lina;
let rami;
let omar;
let sami;
let notificationId;

beforeAll(async () => {
  resetDatabase();
  [lina, rami, omar, sami] = await Promise.all([
    loginAs('lina@darb.jo'),
    loginAs('rami@darb.jo'),
    loginAs('omar@darb.jo'),
    loginAs('sami@darb.jo'),
  ]);
});

describe('notifications', () => {
  it('notifies the shipper when a bid arrives', async () => {
    await sami.post('/api/shipments/2/bids').send({ amount: 115, truckId: 3 }).expect(201);

    const res = await rami.get('/api/notifications');
    expect(res.body.data[0].type).toBe('bid_placed');
    expect(res.body.data[0].metadata.amount).toBe(115);
    notificationId = res.body.data[0].id;

    const count = await rami.get('/api/notifications/unread-count');
    expect(count.body.data.count).toBe(1);
  });

  it('does not notify users about their own actions', async () => {
    const res = await sami.get('/api/notifications');

    expect(res.body.data).toHaveLength(0);
  });

  it("hides someone else's notification (IDOR)", async () => {
    const res = await omar.patch(`/api/notifications/${notificationId}/read`);

    expect(res.status).toBe(404);
  });

  it('marks a notification as read', async () => {
    await rami.patch(`/api/notifications/${notificationId}/read`).expect(200);

    const count = await rami.get('/api/notifications/unread-count');
    expect(count.body.data.count).toBe(0);
  });

  it('tells the winner and the losers, without leaking the winning price', async () => {
    await lina.post('/api/bids/1/accept').expect(200);

    const winner = await omar.get('/api/notifications');
    expect(winner.body.data.map((n) => n.type)).toContain('bid_accepted');

    const loser = await sami.get('/api/notifications');
    const rejected = loser.body.data.find((n) => n.type === 'bid_rejected');
    expect(rejected).toBeDefined();
    expect(rejected.metadata).toEqual({});
  });

  it('requires login for the live stream', async () => {
    const res = await request(app).get('/api/notifications/stream');

    expect(res.status).toBe(401);
  });
});