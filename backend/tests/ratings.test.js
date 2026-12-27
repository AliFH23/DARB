import { beforeAll, describe, expect, it } from 'vitest';
import { loginAs, resetDatabase } from './helpers.js';

let lina;
let omar;
let sami;

beforeAll(async () => {
  resetDatabase();
  [lina, omar, sami] = await Promise.all([
    loginAs('lina@darb.jo'),
    loginAs('omar@darb.jo'),
    loginAs('sami@darb.jo'),
  ]);
});

describe('ratings', () => {
  it('lets the shipper rate the carrier after delivery', async () => {
    const res = await lina.post('/api/ratings/shipments/5').send({ score: 5, comment: 'Fast and careful' });

    expect(res.status).toBe(201);
    expect(res.body.data.ratee_id).toBe(5);
  });

  it('allows only one rating per party', async () => {
    const res = await lina.post('/api/ratings/shipments/5').send({ score: 1 });

    expect(res.status).toBe(409);
  });

  it.each([[0], [6], [3.5], ['5'], [-1]])('rejects an invalid score: %s', async (score) => {
    const res = await sami.post('/api/ratings/shipments/5').send({ score });

    expect(res.status).toBe(400);
  });

  it('blocks users who were not part of the shipment', async () => {
    const res = await omar.post('/api/ratings/shipments/5').send({ score: 1 });

    expect(res.status).toBe(403);
  });

  it('blocks rating before delivery', async () => {
    const res = await lina.post('/api/ratings/shipments/3').send({ score: 5 });

    expect(res.status).toBe(409);
  });

  it('lets the carrier rate the shipper and notifies them', async () => {
    await sami.post('/api/ratings/shipments/5').send({ score: 4 }).expect(201);

    const res = await lina.get('/api/notifications');
    expect(res.body.data.map((n) => n.type)).toContain('rated');
  });

  it("returns a user's rating summary", async () => {
    const res = await omar.get('/api/ratings/users/5');

    expect(res.body.data.summary).toEqual({ average: 5, count: 1 });
    expect(res.body.data.items[0].comment).toBe('Fast and careful');
  });

  it('shows the carrier rating next to their bid', async () => {
    const res = await lina.get('/api/shipments/1/bids');
    const samiBid = res.body.data.find((bid) => bid.carrier_id === 5);

    expect(samiBid.carrier_rating).toBe(5);
    expect(samiBid.carrier_ratings_count).toBe(1);
  });
});