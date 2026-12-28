import { query, withTransaction } from '../config/db.js';
import ApiError from '../utils/ApiError.js';
import { getOffset, splitTotal, buildMeta } from '../utils/pagination.js';
import { createFilterBuilder } from '../utils/filters.js';
import { TRIP_MATCH_CONDITIONS } from '../utils/tripMatching.js';

const MAX_DAYS_AHEAD = 90;

const RATING_COLUMNS = (userColumn) => `
  (SELECT ROUND(AVG(r.score), 2) FROM ratings r WHERE r.ratee_id = ${userColumn}) AS rating,
  (SELECT COUNT(*)::int FROM ratings r WHERE r.ratee_id = ${userColumn}) AS ratings_count`;

export const create = async (viewer, data) => {
  const { rows: trucks } = await query(
    'SELECT owner_id, capacity_kg, is_active FROM trucks WHERE id = $1',
    [data.truckId],
  );
  const truck = trucks[0];

  if (!truck || truck.owner_id !== viewer.id) {
    throw ApiError.badRequest('Please select one of your own trucks');
  }

  if (!truck.is_active) {
    throw ApiError.badRequest('The selected truck is inactive');
  }

  if (data.availableCapacityKg > truck.capacity_kg) {
    throw ApiError.badRequest(
      `Available capacity cannot exceed the truck capacity (${truck.capacity_kg} kg)`,
    );
  }

  const { rows: dateCheck } = await query(
    `SELECT $1::date >= CURRENT_DATE AS not_past,
            $1::date <= CURRENT_DATE + $2::int AS within_range`,
    [data.departureDate, MAX_DAYS_AHEAD],
  );

  if (!dateCheck[0].not_past) {
    throw ApiError.badRequest('Departure date cannot be in the past');
  }

  if (!dateCheck[0].within_range) {
    throw ApiError.badRequest(`Trips can be posted up to ${MAX_DAYS_AHEAD} days ahead`);
  }

  const { rows } = await query(
    `INSERT INTO trips (
       carrier_id, truck_id, origin_city, destination_city, departure_date,
       flex_days, available_capacity_kg, min_price, note
     ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
     RETURNING *`,
    [
      viewer.id,
      data.truckId,
      data.originCity,
      data.destinationCity,
      data.departureDate,
      data.flexDays,
      data.availableCapacityKg,
      data.minPrice ?? null,
      data.note || null,
    ],
  );

  return rows[0];
};

export const listMine = async (viewer, { page, limit, status }) => {
  const filters = createFilterBuilder([viewer.id]);
  filters.addRaw('t.carrier_id = $1');
  filters.add('t.status = ?', status);

  const limitParam = filters.nextParam(limit);
  const offsetParam = filters.nextParam(getOffset(page, limit));

  const { rows } = await query(
    `SELECT t.*, tr.plate_number AS truck_plate, c.name AS truck_category,
            (SELECT COUNT(*)::int FROM shipments s
             WHERE ${TRIP_MATCH_CONDITIONS}
               AND NOT EXISTS (
                 SELECT 1 FROM bids b WHERE b.shipment_id = s.id AND b.carrier_id = t.carrier_id
               )) AS matches_count,
            COUNT(*) OVER()::int AS total_count
     FROM trips t
     JOIN trucks tr ON tr.id = t.truck_id
     LEFT JOIN truck_categories c ON c.id = tr.category_id
     ${filters.where()}
     ORDER BY t.departure_date ASC
     LIMIT ${limitParam} OFFSET ${offsetParam}`,
    filters.params,
  );

  const { items, total } = splitTotal(rows);
  return { items, meta: buildMeta({ page, limit, total }) };
};

export const cancel = async (id, viewer) =>
  withTransaction(async (client) => {
    const { rows } = await client.query(
      'SELECT id, carrier_id, status FROM trips WHERE id = $1 FOR UPDATE',
      [id],
    );
    const trip = rows[0];

    if (!trip) {
      throw ApiError.notFound('Trip not found');
    }

    if (trip.carrier_id !== viewer.id) {
      throw ApiError.forbidden('You can only manage your own trips');
    }

    if (trip.status !== 'active') {
      throw ApiError.conflict('Only active trips can be cancelled');
    }

    const { rows: updated } = await client.query(
      `UPDATE trips SET status = 'cancelled', updated_at = NOW() WHERE id = $1 RETURNING *`,
      [id],
    );

    return updated[0];
  });

export const getMatches = async (id, viewer, { page, limit }) => {
  const { rows: trips } = await query('SELECT id, carrier_id, status FROM trips WHERE id = $1', [id]);
  const trip = trips[0];

  if (!trip) {
    throw ApiError.notFound('Trip not found');
  }

  if (trip.carrier_id !== viewer.id && viewer.role !== 'admin') {
    throw ApiError.forbidden('You can only view matches for your own trips');
  }

  if (trip.status !== 'active') {
    throw ApiError.conflict('This trip is no longer active');
  }

  const { rows } = await query(
    `SELECT s.id, s.title, s.origin_city, s.destination_city, s.pickup_date,
            s.cargo_weight_kg, s.budget, c.name AS category_name,
            s.shipper_id, shipper.full_name AS shipper_name,
            ${RATING_COLUMNS('s.shipper_id')},
            ABS(s.pickup_date - t.departure_date) AS days_apart,
            ROUND(100.0 * s.cargo_weight_kg / t.available_capacity_kg)::int AS capacity_usage,
            COUNT(*) OVER()::int AS total_count
     FROM trips t
     JOIN trucks tr ON tr.id = t.truck_id
     JOIN shipments s ON TRUE
     JOIN users shipper ON shipper.id = s.shipper_id
     LEFT JOIN truck_categories c ON c.id = s.category_id
     WHERE t.id = $1
       AND ${TRIP_MATCH_CONDITIONS}
       AND NOT EXISTS (
         SELECT 1 FROM bids b WHERE b.shipment_id = s.id AND b.carrier_id = t.carrier_id
       )
     ORDER BY days_apart ASC, capacity_usage DESC
     LIMIT $2 OFFSET $3`,
    [id, limit, getOffset(page, limit)],
  );

  const { items, total } = splitTotal(rows);
  return { items, meta: buildMeta({ page, limit, total }) };
};

export const getForShipment = async (shipmentId, viewer) => {
  const { rows: shipments } = await query(
    'SELECT id, shipper_id, status FROM shipments WHERE id = $1',
    [shipmentId],
  );
  const shipment = shipments[0];

  if (!shipment) {
    throw ApiError.notFound('Shipment not found');
  }

  if (shipment.shipper_id !== viewer.id && viewer.role !== 'admin') {
    throw ApiError.forbidden('You can only view trips for your own shipments');
  }

  if (shipment.status !== 'pending') {
    throw ApiError.conflict('This shipment is no longer open');
  }

  const { rows } = await query(
    `SELECT t.id, t.departure_date, t.flex_days, t.available_capacity_kg, t.min_price, t.note,
            t.carrier_id, carrier.full_name AS carrier_name, carrier.is_verified AS carrier_verified,
            ${RATING_COLUMNS('t.carrier_id')},
            c.name AS truck_category,
            ABS(s.pickup_date - t.departure_date) AS days_apart
     FROM shipments s
     JOIN trips t ON TRUE
     JOIN trucks tr ON tr.id = t.truck_id
     JOIN users carrier ON carrier.id = t.carrier_id
     LEFT JOIN truck_categories c ON c.id = tr.category_id
     WHERE s.id = $1 AND ${TRIP_MATCH_CONDITIONS}
     ORDER BY days_apart ASC, rating DESC NULLS LAST
     LIMIT 20`,
    [shipmentId],
  );

  return rows;
};