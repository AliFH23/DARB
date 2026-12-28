import { query, withTransaction } from '../config/db.js';
import ApiError from '../utils/ApiError.js';
import { getOffset, splitTotal, buildMeta } from '../utils/pagination.js';
import { createFilterBuilder } from '../utils/filters.js';
import { generateOtp } from '../utils/otp.js';
import * as shipmentService from './shipment.service.js';
import * as events from './event.service.js';
import { buildUpdateSet } from '../utils/sql.js';
import { TRIP_MATCH_CONDITIONS } from '../utils/tripMatching.js';


export const listForShipment = async (shipmentId, viewer) => {
  const { rows: shipments } = await query('SELECT shipper_id FROM shipments WHERE id = $1', [
    shipmentId,
  ]);

  if (!shipments[0]) {
    throw ApiError.notFound('Shipment not found');
  }

  if (shipments[0].shipper_id !== viewer.id && viewer.role !== 'admin') {
    throw ApiError.forbidden('Only the shipment owner can view its bids');
  }

  const { rows } = await query(
    `SELECT b.id, b.shipment_id, b.amount, b.note, b.status, b.created_at,
            b.carrier_id, u.full_name AS carrier_name, u.city AS carrier_city,
            u.is_verified AS carrier_verified,
                        (SELECT ROUND(AVG(r.score), 2) FROM ratings r WHERE r.ratee_id = b.carrier_id) AS carrier_rating,
            (SELECT COUNT(*)::int FROM ratings r WHERE r.ratee_id = b.carrier_id) AS carrier_ratings_count,
            b.truck_id, t.plate_number AS truck_plate, t.capacity_kg AS truck_capacity_kg,
            c.name AS truck_category
     FROM bids b
     JOIN users u ON u.id = b.carrier_id
     LEFT JOIN trucks t ON t.id = b.truck_id
     LEFT JOIN truck_categories c ON c.id = t.category_id
     WHERE b.shipment_id = $1
     ORDER BY b.amount ASC, b.created_at ASC`,
    [shipmentId],
  );

  return rows;
};

export const listMine = async (viewer, { page, limit, search, status }) => {
  const filters = createFilterBuilder([viewer.id]);
  filters.addRaw('b.carrier_id = $1');
  filters.add('b.status = ?', status);
  filters.add('s.title ILIKE ?', search ? `%${search}%` : '');

  const limitParam = filters.nextParam(limit);
  const offsetParam = filters.nextParam(getOffset(page, limit));

  const { rows } = await query(
    `SELECT b.id, b.amount, b.note, b.status, b.created_at,
            b.shipment_id, s.title AS shipment_title, s.origin_city, s.destination_city,
            s.pickup_date, s.cargo_weight_kg, s.status AS shipment_status,
            t.plate_number AS truck_plate,
            COUNT(*) OVER()::int AS total_count
     FROM bids b
     JOIN shipments s ON s.id = b.shipment_id
     LEFT JOIN trucks t ON t.id = b.truck_id
     ${filters.where()}
     ORDER BY b.created_at DESC
     LIMIT ${limitParam} OFFSET ${offsetParam}`,
    filters.params,
  );

  const { items, total } = splitTotal(rows);
  return { items, meta: buildMeta({ page, limit, total }) };
};

export const create = async (shipmentId, viewer, { amount, note, truckId }) => {
  const { rows: shipments } = await query(
    'SELECT id, shipper_id, status, cargo_weight_kg, category_id FROM shipments WHERE id = $1',
    [shipmentId],
  );
  const shipment = shipments[0];

  if (!shipment) {
    throw ApiError.notFound('Shipment not found');
  }

  if (shipment.status !== 'pending') {
    throw ApiError.conflict('This shipment is no longer accepting bids');
  }

  if (shipment.shipper_id === viewer.id) {
    throw ApiError.badRequest('You cannot bid on your own shipment');
  }

  const { rows: trucks } = await query(
    'SELECT owner_id, category_id, capacity_kg, is_active FROM trucks WHERE id = $1',
    [truckId],
  );
  const truck = trucks[0];

  if (!truck || truck.owner_id !== viewer.id) {
    throw ApiError.badRequest('Please select one of your own trucks');
  }

  if (!truck.is_active) {
    throw ApiError.badRequest('The selected truck is inactive');
  }

  if (truck.capacity_kg < shipment.cargo_weight_kg) {
    throw ApiError.badRequest(
      `Truck capacity (${truck.capacity_kg} kg) is less than the cargo weight (${shipment.cargo_weight_kg} kg)`,
    );
  }

  if (shipment.category_id && truck.category_id !== shipment.category_id) {
    throw ApiError.badRequest('The selected truck type does not match the required category');
  }

  return withTransaction(async (client) => {
    const { rows } = await client.query(
      `INSERT INTO bids (shipment_id, carrier_id, truck_id, amount, note)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, shipment_id, carrier_id, truck_id, amount, note, status, created_at`,
      [shipmentId, viewer.id, truckId, amount, note || null],
    );

    await events.record(client, {
      shipmentId: shipment.id,
      actorId: viewer.id,
      type: 'bid_placed',
      metadata: { bidId: rows[0].id, amount: rows[0].amount },
    });

    return rows[0];
  });
};

export const withdraw = async (bidId, viewer) => {
  await withTransaction(async (client) => {
    const { rows } = await client.query(
      'SELECT id, shipment_id, carrier_id, amount, status FROM bids WHERE id = $1 FOR UPDATE',
      [bidId],
    );
    const bid = rows[0];

    if (!bid) {
      throw ApiError.notFound('Bid not found');
    }

    if (bid.carrier_id !== viewer.id) {
      throw ApiError.forbidden('You can only withdraw your own bids');
    }

    if (bid.status !== 'pending') {
      throw ApiError.conflict('Only pending bids can be withdrawn');
    }

    await client.query('DELETE FROM bids WHERE id = $1', [bid.id]);
    await events.record(client, {
      shipmentId: bid.shipment_id,
      actorId: viewer.id,
      type: 'bid_withdrawn',
      metadata: { bidId: bid.id, amount: bid.amount },
    });
  });
};

export const accept = async (bidId, viewer) => {
  const shipmentId = await withTransaction(async (client) => {
    const { rows: bids } = await client.query(
      'SELECT id, shipment_id, carrier_id, truck_id, amount, status FROM bids WHERE id = $1 FOR UPDATE',
      [bidId],
    );
    const bid = bids[0];

    if (!bid) {
      throw ApiError.notFound('Bid not found');
    }

    const { rows: shipments } = await client.query(
      'SELECT id, shipper_id, status FROM shipments WHERE id = $1 FOR UPDATE',
      [bid.shipment_id],
    );
    const shipment = shipments[0];

    if (shipment.shipper_id !== viewer.id) {
      throw ApiError.forbidden('Only the shipment owner can accept bids');
    }

    if (shipment.status !== 'pending') {
      throw ApiError.conflict('This shipment has already been assigned or closed');
    }

    if (bid.status !== 'pending') {
      throw ApiError.conflict('Only pending bids can be accepted');
    }

    await client.query(`UPDATE bids SET status = 'accepted' WHERE id = $1`, [bid.id]);

    await client.query(
      `UPDATE bids SET status = 'rejected'
       WHERE shipment_id = $1 AND id <> $2 AND status = 'pending'`,
      [bid.shipment_id, bid.id],
    );

    const { rows: matchedTrips } = await client.query(
      `SELECT t.id
       FROM trips t
       JOIN trucks tr ON tr.id = t.truck_id
       JOIN shipments s ON s.id = $1
       WHERE t.carrier_id = $2 AND t.truck_id = $3 AND ${TRIP_MATCH_CONDITIONS}
       ORDER BY ABS(s.pickup_date - t.departure_date)
       LIMIT 1`,
      [bid.shipment_id, bid.carrier_id, bid.truck_id],
    );

    await client.query(
      `UPDATE shipments
       SET status = 'accepted', carrier_id = $1, truck_id = $2, agreed_price = $3,
           delivery_otp = $4, otp_failed_attempts = 0, accepted_at = NOW(), trip_id = $6
       WHERE id = $5`,
      [bid.carrier_id, bid.truck_id, bid.amount, generateOtp(), bid.shipment_id, matchedTrips[0]?.id ?? null],
    );

    await events.record(client, {
      shipmentId: bid.shipment_id,
      actorId: viewer.id,
      type: 'bid_accepted',
      metadata: { bidId: bid.id, carrierId: bid.carrier_id, amount: bid.amount },
    });

    return bid.shipment_id;
  });

  return shipmentService.getById(shipmentId, viewer);
};

export const adminList = async ({ page, limit, search, status, shipmentId }) => {
  const filters = createFilterBuilder();
  filters.add('(s.title ILIKE ? OR carrier.full_name ILIKE ?)', search ? `%${search}%` : '');
  filters.add('b.status = ?', status);
  filters.add('b.shipment_id = ?', shipmentId);

  const limitParam = filters.nextParam(limit);
  const offsetParam = filters.nextParam(getOffset(page, limit));

  const { rows } = await query(
    `SELECT b.id, b.amount, b.note, b.status, b.created_at, b.updated_at,
            b.shipment_id, s.title AS shipment_title, s.status AS shipment_status,
            s.origin_city, s.destination_city,
            b.carrier_id, carrier.full_name AS carrier_name,
            shipper.full_name AS shipper_name,
            t.plate_number AS truck_plate,
            COUNT(*) OVER()::int AS total_count
     FROM bids b
     JOIN shipments s ON s.id = b.shipment_id
     JOIN users carrier ON carrier.id = b.carrier_id
     JOIN users shipper ON shipper.id = s.shipper_id
     LEFT JOIN trucks t ON t.id = b.truck_id
     ${filters.where()}
     ORDER BY b.created_at DESC
     LIMIT ${limitParam} OFFSET ${offsetParam}`,
    filters.params,
  );

  const { items, total } = splitTotal(rows);
  return { items, meta: buildMeta({ page, limit, total }) };
};

export const adminCreate = ({ shipmentId, carrierId, ...data }) =>
  create(shipmentId, { id: carrierId, role: 'user' }, data);

const getBidForAdmin = async (id) => {
  const { rows } = await query('SELECT id, status FROM bids WHERE id = $1', [id]);

  if (!rows[0]) {
    throw ApiError.notFound('Bid not found');
  }

  if (rows[0].status === 'accepted') {
    throw ApiError.conflict('Accepted bids cannot be changed. Manage the shipment instead.');
  }

  return rows[0];
};

export const adminUpdate = async (id, { amount, note, status }) => {
  await getBidForAdmin(id);

  const { set, values } = buildUpdateSet(
    { amount, note, status },
    { amount: 'amount', note: 'note', status: 'status' },
  );

  const { rows } = await query(
    `UPDATE bids SET ${set} WHERE id = $${values.length + 1}
     RETURNING id, shipment_id, carrier_id, truck_id, amount, note, status, created_at, updated_at`,
    [...values, id],
  );

  return rows[0];
};

export const adminRemove = async (id) => {
  await getBidForAdmin(id);
  await query('DELETE FROM bids WHERE id = $1', [id]);
};