import { query } from '../config/db.js';

const getSummary = async (days) => {
  const { rows } = await query(
    `WITH range AS (SELECT (CURRENT_DATE - ($1::int - 1))::timestamptz AS start)
     SELECT
       COUNT(*) FILTER (WHERE s.created_at >= r.start)::int AS shipments_created,
       COUNT(*) FILTER (WHERE s.delivered_at >= r.start)::int AS deliveries,
       COALESCE(SUM(s.agreed_price) FILTER (WHERE s.delivered_at >= r.start), 0) AS gmv,
       COALESCE(SUM(s.platform_fee) FILTER (WHERE s.delivered_at >= r.start), 0) AS revenue,
       COUNT(*) FILTER (WHERE s.delivered_at >= r.start AND s.trip_id IS NOT NULL)::int AS backhaul_deliveries
     FROM shipments s CROSS JOIN range r`,
    [days],
  );

  const row = rows[0];

  return {
    shipmentsCreated: row.shipments_created,
    deliveries: row.deliveries,
    gmv: row.gmv,
    revenue: row.revenue,
    backhaulDeliveries: row.backhaul_deliveries,
    backhaulRate: row.deliveries ? Math.round((row.backhaul_deliveries / row.deliveries) * 100) : 0,
  };
};

const getDaily = async (days) => {
  const { rows } = await query(
    `WITH days AS (
       SELECT generate_series(CURRENT_DATE - ($1::int - 1), CURRENT_DATE, INTERVAL '1 day')::date AS day
     )
     SELECT d.day,
            (SELECT COUNT(*)::int FROM shipments s WHERE s.created_at::date = d.day) AS shipments_created,
            (SELECT COUNT(*)::int FROM shipments s WHERE s.delivered_at::date = d.day) AS deliveries,
            (SELECT COALESCE(SUM(s.platform_fee), 0) FROM shipments s WHERE s.delivered_at::date = d.day) AS revenue
     FROM days d
     ORDER BY d.day`,
    [days],
  );

  return rows;
};

const getTopRoutes = async (days) => {
  const { rows } = await query(
    `SELECT origin_city, destination_city, COUNT(*)::int AS shipments,
            ROUND(AVG(agreed_price), 2) AS average_price
     FROM shipments
     WHERE created_at >= CURRENT_DATE - ($1::int - 1)
     GROUP BY origin_city, destination_city
     ORDER BY shipments DESC
     LIMIT 5`,
    [days],
  );

  return rows;
};

const getStatusBreakdown = async () => {
  const { rows } = await query(
    'SELECT status, COUNT(*)::int AS count FROM shipments GROUP BY status ORDER BY count DESC',
  );

  return rows;
};

const getUsers = async (days) => {
  const { rows } = await query(
    `SELECT COUNT(*)::int AS total,
            COUNT(*) FILTER (WHERE created_at >= CURRENT_DATE - ($1::int - 1))::int AS new_users,
            COUNT(*) FILTER (WHERE is_verified)::int AS verified,
            (SELECT COUNT(*)::int FROM verification_documents WHERE status = 'pending') AS pending_documents
     FROM users
     WHERE role = 'user'`,
    [days],
  );

  return rows[0];
};

export const getAnalytics = async (days) => {
  const [summary, daily, topRoutes, statusBreakdown, users] = await Promise.all([
    getSummary(days),
    getDaily(days),
    getTopRoutes(days),
    getStatusBreakdown(),
    getUsers(days),
  ]);

  return { days, summary, daily, topRoutes, statusBreakdown, users };
};