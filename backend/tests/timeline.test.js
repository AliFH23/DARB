import { beforeAll, describe, expect, it } from 'vitest';
import { query } from '../src/config/db.js';
import { loginAs, resetDatabase } from './helpers.js';

let lina;
let omar;
let sami;
let shipmentId;
let otp;

beforeAll(async () => {
  resetDatabase();
  [lina, omar, sami] = await Promise.all([
    loginAs('lina@darb.jo'),
    loginAs('omar@darb.jo'),
    loginAs('sami@darb.jo'),
  ]);
});

describe('shipment timeline', () => {
  it('records every step of the lifecycle in order', async () => {
    const created = await lina.post('/api/shipments').send({
      title: 'Timeline test load',
      cargoWeightKg: 500,
      originCity: 'Amman',
      destinationCity: 'Aqaba',
      pickupDate: '2027-03-01',
    });
    expect(created.status).toBe(201);
    shipmentId = created.body.data.id;

    await omar.post(`/api/shipments/${shipmentId}/bids`).send({ amount: 90, truckId: 1 }).expect(201);
    const samiBid = await sami
      .post(`/api/shipments/${shipmentId}/bids`)
      .send({ amount: 80, truckId: 4 })
      .expect(201);

    const accepted = await lina.post(`/api/bids/${samiBid.body.data.id}/accept`).expect(200);
    otp = accepted.body.data.delivery_otp;

    await sami.patch(`/api/shipments/${shipmentId}/start`).expect(200);
    const wrongOtp = otp === '0000' ? '1111' : '0000';
    await sami.post(`/api/shipments/${shipmentId}/verify-delivery`).send({ otp: wrongOtp }).expect(400);
    await sami.post(`/api/shipments/${shipmentId}/verify-delivery`).send({ otp }).expect(200);

    const res = await lina.get(`/api/shipments/${shipmentId}/events`);

    expect(res.status).toBe(200);
    expect(res.body.data.map((event) => event.type)).toEqual([
      'created',
      'bid_placed',
      'bid_placed',
      'bid_accepted',
      'transit_started',
      'delivery_attempt_failed',
      'delivered',
    ]);
  });

  it('never stores the delivery code in the timeline', async () => {
    const res = await lina.get(`/api/shipments/${shipmentId}/events`);

    expect(JSON.stringify(res.body)).not.toContain(otp);
  });

  it('hides competing bids from the carrier', async () => {
    const res = await sami.get(`/api/shipments/${shipmentId}/events`);
    const bidEvents = res.body.data.filter((event) => event.type === 'bid_placed');

    expect(bidEvents).toHaveLength(1);
    expect(bidEvents[0].actor_name).toBe('Sami Khaled');
  });

  it('blocks users who are not part of the shipment', async () => {
    const res = await omar.get(`/api/shipments/${shipmentId}/events`);

    expect(res.status).toBe(403);
  });

  it('refuses to rewrite history at the database level', async () => {
    await expect(query(`UPDATE shipment_events SET type = 'delivered'`)).rejects.toThrow(
      'append-only',
    );
  });
});