import { beforeAll, describe, expect, it } from 'vitest';
import { loginAs, resetDatabase } from './helpers.js';

const daysFromNow = (days) => new Date(Date.now() + days * 86_400_000).toISOString().slice(0, 10);

const OMAR_TRIP = {
  truckId: 1,
  originCity: 'Aqaba',
  destinationCity: 'Amman',
  departureDate: daysFromNow(9),
  flexDays: 2,
  availableCapacityKg: 5000,
};

let lina;
let rami;
let omar;
let sami;
let tripId;
let matchingShipmentId;
let heavyShipmentId;

beforeAll(async () => {
  resetDatabase();
  [lina, rami, omar, sami] = await Promise.all([
    loginAs('lina@darb.jo'),
    loginAs('rami@darb.jo'),
    loginAs('omar@darb.jo'),
    loginAs('sami@darb.jo'),
  ]);
});

describe('posting a trip', () => {
  it("rejects a trip on someone else's truck", async () => {
    const res = await sami.post('/api/trips').send(OMAR_TRIP);

    expect(res.status).toBe(400);
  });

  it('rejects capacity larger than the truck', async () => {
    const res = await omar.post('/api/trips').send({ ...OMAR_TRIP, availableCapacityKg: 9000 });

    expect(res.status).toBe(400);
  });

  it('rejects a departure date in the past', async () => {
    const res = await omar.post('/api/trips').send({ ...OMAR_TRIP, departureDate: daysFromNow(-1) });

    expect(res.status).toBe(400);
  });

  it('rejects the same origin and destination', async () => {
    const res = await omar.post('/api/trips').send({ ...OMAR_TRIP, destinationCity: 'Aqaba' });

    expect(res.status).toBe(400);
  });

  it('posts a valid return trip', async () => {
    const res = await omar.post('/api/trips').send(OMAR_TRIP);

    expect(res.status).toBe(201);
    tripId = res.body.data.id;
  });
});

describe('matching', () => {
  it('notifies the carrier when a matching shipment is posted', async () => {
    const created = await lina.post('/api/shipments').send({
      title: 'Chilled dairy',
      cargoWeightKg: 2000,
      originCity: 'Aqaba',
      destinationCity: 'Amman',
      pickupDate: daysFromNow(10),
      categoryId: 1,
    });
    expect(created.status).toBe(201);
    matchingShipmentId = created.body.data.id;

    const res = await omar.get('/api/notifications');
    expect(res.body.data.map((n) => n.type)).toContain('trip_match');
  });

  it('skips shipments heavier than the free capacity', async () => {
    const heavy = await lina.post('/api/shipments').send({
      title: 'Heavy frozen load',
      cargoWeightKg: 6000,
      originCity: 'Aqaba',
      destinationCity: 'Amman',
      pickupDate: daysFromNow(10),
      categoryId: 1,
    });
    heavyShipmentId = heavy.body.data.id;

    const res = await omar.get(`/api/trips/${tripId}/matches`);
    const ids = res.body.data.map((shipment) => shipment.id);

    expect(ids).toContain(matchingShipmentId);
    expect(ids).not.toContain(heavyShipmentId);
  });

  it("blocks viewing another carrier's matches", async () => {
    const res = await sami.get(`/api/trips/${tripId}/matches`);

    expect(res.status).toBe(403);
  });

  it('shows returning trucks to the shipment owner', async () => {
    const res = await lina.get(`/api/trips/for-shipment/${matchingShipmentId}`);

    expect(res.status).toBe(200);
    expect(res.body.data[0].carrier_name).toBe('Omar Saleh');
  });

  it("blocks viewing trips for someone else's shipment", async () => {
    const res = await rami.get(`/api/trips/for-shipment/${matchingShipmentId}`);

    expect(res.status).toBe(403);
  });
});

describe('cancelling a trip', () => {
  it("blocks cancelling someone else's trip", async () => {
    const res = await sami.patch(`/api/trips/${tripId}/cancel`);

    expect(res.status).toBe(403);
  });

  it('cancels the trip and stops matching', async () => {
    await omar.patch(`/api/trips/${tripId}/cancel`).expect(200);

    const res = await lina.get(`/api/trips/for-shipment/${matchingShipmentId}`);
    expect(res.body.data).toHaveLength(0);
  });
});