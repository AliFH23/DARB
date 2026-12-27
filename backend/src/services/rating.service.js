import { query, withTransaction } from '../config/db.js';
import ApiError from '../utils/ApiError.js';
import { getOffset, splitTotal, buildMeta } from '../utils/pagination.js';
import * as events from './event.service.js';

const RATING_WINDOW_DAYS = 30;

export const create = async (shipmentId, viewer, { score, comment }) =>
  withTransaction(async (client) => {
    const { rows: shipments } = await client.query(
      `SELECT id, shipper_id, carrier_id, status,
              delivered_at < NOW() - make_interval(days => $2) AS window_closed
       FROM shipments WHERE id = $1 FOR UPDATE`,
      [shipmentId, RATING_WINDOW_DAYS],
    );
    const shipment = shipments[0];

    if (!shipment) {
      throw ApiError.notFound('Shipment not found');
    }

    const isShipper = shipment.shipper_id === viewer.id;
    const isCarrier = shipment.carrier_id === viewer.id;

    if (!isShipper && !isCarrier) {
      throw ApiError.forbidden('Only the shipment parties can rate each other');
    }

    if (shipment.status !== 'delivered') {
      throw ApiError.conflict('You can only rate after delivery');
    }

    if (shipment.window_closed) {
      throw ApiError.conflict('The rating window for this shipment has closed');
    }

    const { rows: existing } = await client.query(
      'SELECT id FROM ratings WHERE shipment_id = $1 AND rater_id = $2',
      [shipment.id, viewer.id],
    );

    if (existing[0]) {
      throw ApiError.conflict('You have already rated this shipment');
    }

    const rateeId = isShipper ? shipment.carrier_id : shipment.shipper_id;

    const { rows } = await client.query(
      `INSERT INTO ratings (shipment_id, rater_id, ratee_id, score, comment)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, shipment_id, rater_id, ratee_id, score, comment, created_at`,
      [shipment.id, viewer.id, rateeId, score, comment || null],
    );

    await events.record(client, {
      shipmentId: shipment.id,
      actorId: viewer.id,
      type: 'rated',
      metadata: { rateeId, score },
    });

    return rows[0];
  });

export const listForUser = async (userId, { page, limit }) => {
  const { rows: users } = await query('SELECT id FROM users WHERE id = $1', [userId]);

  if (!users[0]) {
    throw ApiError.notFound('User not found');
  }

  const { rows: summaryRows } = await query(
    `SELECT ROUND(AVG(score), 2) AS average, COUNT(*)::int AS count
     FROM ratings WHERE ratee_id = $1`,
    [userId],
  );

  const { rows } = await query(
    `SELECT r.id, r.score, r.comment, r.created_at,
            rater.full_name AS rater_name,
            s.origin_city, s.destination_city,
            COUNT(*) OVER()::int AS total_count
     FROM ratings r
     JOIN users rater ON rater.id = r.rater_id
     JOIN shipments s ON s.id = r.shipment_id
     WHERE r.ratee_id = $1
     ORDER BY r.created_at DESC
     LIMIT $2 OFFSET $3`,
    [userId, limit, getOffset(page, limit)],
  );

  const { items, total } = splitTotal(rows);
  return { summary: summaryRows[0], items, meta: buildMeta({ page, limit, total }) };
};