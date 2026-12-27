import { query } from '../config/db.js';
import ApiError from '../utils/ApiError.js';

export const getSettings = async () => {
  const { rows } = await query(
    `SELECT value, updated_at FROM platform_settings WHERE key = 'commission_rate'`,
  );

  if (!rows[0]) {
    throw ApiError.notFound('Platform settings not found');
  }

  return { commissionRate: rows[0].value, updatedAt: rows[0].updated_at };
};

export const updateCommissionRate = async (commissionRate, adminId) => {
  const { rows } = await query(
    `UPDATE platform_settings
     SET value = $1, updated_by = $2, updated_at = NOW()
     WHERE key = 'commission_rate'
     RETURNING value, updated_at`,
    [commissionRate, adminId],
  );

  if (!rows[0]) {
    throw ApiError.notFound('Platform settings not found');
  }

  return { commissionRate: rows[0].value, updatedAt: rows[0].updated_at };
};