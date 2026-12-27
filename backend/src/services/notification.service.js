import { query } from '../config/db.js';
import ApiError from '../utils/ApiError.js';
import { getOffset, splitTotal, buildMeta } from '../utils/pagination.js';
import { createFilterBuilder } from '../utils/filters.js';

const SELECT_NOTIFICATIONS = `
  SELECT n.id, n.type, n.metadata, n.read_at, n.created_at,
         n.shipment_id, s.title AS shipment_title,
         actor.full_name AS actor_name
  FROM notifications n
  LEFT JOIN shipments s ON s.id = n.shipment_id
  LEFT JOIN shipment_events e ON e.id = n.event_id
  LEFT JOIN users actor ON actor.id = e.actor_id`;

export const list = async (userId, { page, limit, unread }) => {
  const filters = createFilterBuilder([userId]);
  filters.addRaw('n.user_id = $1');

  if (unread) {
    filters.addRaw('n.read_at IS NULL');
  }

  const limitParam = filters.nextParam(limit);
  const offsetParam = filters.nextParam(getOffset(page, limit));

  const { rows } = await query(
    `${SELECT_NOTIFICATIONS.replace('SELECT', 'SELECT COUNT(*) OVER()::int AS total_count,')}
     ${filters.where()}
     ORDER BY n.created_at DESC, n.id DESC
     LIMIT ${limitParam} OFFSET ${offsetParam}`,
    filters.params,
  );

  const { items, total } = splitTotal(rows);
  return { items, meta: buildMeta({ page, limit, total }) };
};

export const unreadCount = async (userId) => {
  const { rows } = await query(
    'SELECT COUNT(*)::int AS count FROM notifications WHERE user_id = $1 AND read_at IS NULL',
    [userId],
  );

  return { count: rows[0].count };
};

export const markRead = async (id, userId) => {
  const { rows } = await query(
    `UPDATE notifications SET read_at = COALESCE(read_at, NOW())
     WHERE id = $1 AND user_id = $2
     RETURNING id, read_at`,
    [id, userId],
  );

  if (!rows[0]) {
    throw ApiError.notFound('Notification not found');
  }

  return rows[0];
};

export const markAllRead = async (userId) => {
  const { rowCount } = await query(
    'UPDATE notifications SET read_at = NOW() WHERE user_id = $1 AND read_at IS NULL',
    [userId],
  );

  return { updated: rowCount };
};

export const getForPush = async (id) => {
  const { rows } = await query(`${SELECT_NOTIFICATIONS} WHERE n.id = $1`, [id]);
  return rows[0] ?? null;
};