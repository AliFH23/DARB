import bcrypt from 'bcryptjs';
import { query } from '../config/db.js';
import ApiError from '../utils/ApiError.js';
import { buildUpdateSet } from '../utils/sql.js';
import { deleteUploadedFile } from '../utils/files.js';
import { PUBLIC_USER_FIELDS } from '../utils/constants.js';
import { revokeAllUserTokens } from './auth.service.js';

const PROFILE_COLUMNS = {
  fullName: 'full_name',
  phone: 'phone',
  city: 'city',
  avatarUrl: 'avatar_url',
};

export const updateProfile = async (userId, data, avatarUrl) => {
  const { rows: current } = await query('SELECT avatar_url FROM users WHERE id = $1', [userId]);
  const { set, values } = buildUpdateSet({ ...data, avatarUrl }, PROFILE_COLUMNS);

  if (!set) {
    throw ApiError.badRequest('No changes provided');
  }

  const { rows } = await query(
    `UPDATE users SET ${set} WHERE id = $${values.length + 1} RETURNING ${PUBLIC_USER_FIELDS}`,
    [...values, userId],
  );

  if (avatarUrl && current[0]?.avatar_url) {
    await deleteUploadedFile(current[0].avatar_url);
  }

  return rows[0];
};

export const changePassword = async (userId, { currentPassword, newPassword }) => {
  const { rows } = await query('SELECT password_hash FROM users WHERE id = $1', [userId]);

  const isValid = rows[0] && (await bcrypt.compare(currentPassword, rows[0].password_hash));
  if (!isValid) {
    throw ApiError.badRequest('Current password is incorrect');
  }

  const passwordHash = await bcrypt.hash(newPassword, 12);
  await query('UPDATE users SET password_hash = $1 WHERE id = $2', [passwordHash, userId]);
  await revokeAllUserTokens(userId);
};