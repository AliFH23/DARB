import { query } from '../config/db.js';
import ApiError from '../utils/ApiError.js';
import { PUBLIC_USER_FIELDS } from '../utils/constants.js';
import { getOffset, splitTotal, buildMeta } from '../utils/pagination.js';
import { createFilterBuilder } from '../utils/filters.js';
import { SHIPMENT_STATUSES } from '../utils/shipmentStatus.js';
import { revokeAllUserTokens } from './auth.service.js';

export const getStats = async () => {
  const [totals, byStatus, topRoutes, recent] = await Promise.all([
    query(`
      SELECT
        (SELECT COUNT(*)::int FROM users) AS total_users,
        (SELECT COUNT(*)::int FROM users WHERE status = 'suspended') AS suspended_users,
        (SELECT COUNT(*)::int FROM users WHERE is_verified) AS verified_users,
        (SELECT COUNT(*)::int FROM trucks) AS total_trucks,
        (SELECT COUNT(*)::int FROM shipments) AS total_shipments,
        (SELECT COUNT(*)::int FROM bids) AS total_bids,
        (SELECT COALESCE(SUM(agreed_price), 0) FROM shipments WHERE status = 'delivered') AS delivered_value
    `),
    query('SELECT status, COUNT(*)::int AS count FROM shipments GROUP BY status'),
    query(`
      SELECT origin_city, destination_city, COUNT(*)::int AS shipments
      FROM shipments
      GROUP BY origin_city, destination_city
      ORDER BY shipments DESC
      LIMIT 5
    `),
    query(`
      SELECT s.id, s.title, s.status, s.origin_city, s.destination_city, s.created_at,
             u.full_name AS shipper_name
      FROM shipments s
      JOIN users u ON u.id = s.shipper_id
      ORDER BY s.created_at DESC
      LIMIT 5
    `),
  ]);

  const shipmentsByStatus = Object.fromEntries(SHIPMENT_STATUSES.map((status) => [status, 0]));
  byStatus.rows.forEach(({ status, count }) => {
    shipmentsByStatus[status] = count;
  });

  return {
    totals: totals.rows[0],
    shipmentsByStatus,
    topRoutes: topRoutes.rows,
    recentShipments: recent.rows,
  };
};

export const listUsers = async ({ page, limit, search, role, status, isVerified }) => {
  const filters = createFilterBuilder();
  filters.add('(u.full_name ILIKE ? OR u.email ILIKE ?)', search ? `%${search}%` : '');
  filters.add('u.role = ?', role);
  filters.add('u.status = ?', status);
  filters.add('u.is_verified = ?', isVerified);

  const limitParam = filters.nextParam(limit);
  const offsetParam = filters.nextParam(getOffset(page, limit));

  const fields = PUBLIC_USER_FIELDS.split(', ')
    .map((field) => `u.${field}`)
    .join(', ');

  const { rows } = await query(
    `SELECT ${fields},
            (SELECT COUNT(*)::int FROM trucks t WHERE t.owner_id = u.id) AS trucks_count,
            (SELECT COUNT(*)::int FROM shipments s WHERE s.shipper_id = u.id) AS shipments_count,
            COUNT(*) OVER()::int AS total_count
     FROM users u
     ${filters.where()}
     ORDER BY u.created_at DESC
     LIMIT ${limitParam} OFFSET ${offsetParam}`,
    filters.params,
  );

  const { items, total } = splitTotal(rows);
  return { items, meta: buildMeta({ page, limit, total }) };
};

export const getUser = async (id) => {
  const { rows } = await query(`SELECT ${PUBLIC_USER_FIELDS} FROM users WHERE id = $1`, [id]);

  if (!rows[0]) {
    throw ApiError.notFound('User not found');
  }

  return rows[0];
};

export const updateUserStatus = async (adminId, userId, status) => {
  if (adminId === userId) {
    throw ApiError.badRequest('You cannot change your own status');
  }

  const target = await getUser(userId);

  if (target.role === 'admin') {
    throw ApiError.forbidden('Admin accounts cannot be suspended');
  }

  const { rows } = await query(
    `UPDATE users SET status = $1 WHERE id = $2 RETURNING ${PUBLIC_USER_FIELDS}`,
    [status, userId],
  );

  if (status === 'suspended') {
    await revokeAllUserTokens(userId);
  }

  return rows[0];
};

export const setUserVerified = async (userId, isVerified) => {
  const { rows } = await query(
    `UPDATE users SET is_verified = $1 WHERE id = $2 RETURNING ${PUBLIC_USER_FIELDS}`,
    [isVerified, userId],
  );

  if (!rows[0]) {
    throw ApiError.notFound('User not found');
  }

  return rows[0];
};