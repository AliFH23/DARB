import bcrypt from 'bcryptjs';
import { query } from '../config/db.js';
import env from '../config/env.js';
import ApiError from '../utils/ApiError.js';
import { PUBLIC_USER_FIELDS } from '../utils/constants.js';
import { signAccessToken, signRefreshToken, verifyRefreshToken, hashToken } from '../utils/tokens.js';
import { securityLog } from '../utils/logger.js';

const DUMMY_HASH = bcrypt.hashSync('dummy-password-for-timing-safety', 12);

const issueTokens = async (user) => {
  const accessToken = signAccessToken(user);
  const refreshToken = signRefreshToken(user);

  await query(
    `INSERT INTO refresh_tokens (user_id, token_hash, expires_at)
     VALUES ($1, $2, NOW() + make_interval(days => $3))`,
    [user.id, hashToken(refreshToken), env.jwt.refreshTtlDays],
  );

  return { accessToken, refreshToken };
};

export const revokeAllUserTokens = (userId) =>
  query('UPDATE refresh_tokens SET revoked_at = NOW() WHERE user_id = $1 AND revoked_at IS NULL', [
    userId,
  ]);

export const register = async ({ fullName, email, password, phone, city }) => {
  const existing = await query('SELECT 1 FROM users WHERE email = $1', [email]);
  if (existing.rowCount) {
    throw ApiError.conflict('Email is already registered');
  }

  const passwordHash = await bcrypt.hash(password, 12);

  const { rows } = await query(
    `INSERT INTO users (full_name, email, password_hash, phone, city)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING ${PUBLIC_USER_FIELDS}`,
    [fullName, email, passwordHash, phone ?? null, city ?? null],
  );

  const user = rows[0];
  const tokens = await issueTokens(user);
  return { user, tokens };
};

export const login = async ({ email, password }) => {
  const { rows } = await query(
    `SELECT ${PUBLIC_USER_FIELDS}, password_hash FROM users WHERE email = $1`,
    [email],
  );
  const user = rows[0];

  const isValid = await bcrypt.compare(password, user?.password_hash ?? DUMMY_HASH);

  if (!user || !isValid) {
    throw ApiError.unauthorized('Invalid email or password');
  }

  if (user.status === 'suspended') {
    throw ApiError.forbidden('Your account has been suspended');
  }

  delete user.password_hash;
  const tokens = await issueTokens(user);
  return { user, tokens };
};

export const refresh = async (refreshToken) => {
  if (!refreshToken) {
    throw ApiError.unauthorized('Refresh token missing');
  }

  try {
    verifyRefreshToken(refreshToken);
  } catch {
    throw ApiError.unauthorized('Invalid or expired refresh token');
  }

  const tokenHash = hashToken(refreshToken);

  const { rows } = await query(
    `UPDATE refresh_tokens SET revoked_at = NOW()
     WHERE token_hash = $1 AND revoked_at IS NULL AND expires_at > NOW()
     RETURNING user_id`,
    [tokenHash],
  );

  if (!rows[0]) {
    const { rows: reused } = await query(
      'SELECT user_id FROM refresh_tokens WHERE token_hash = $1 AND revoked_at IS NOT NULL',
      [tokenHash],
    );
    if (reused[0]) {
      securityLog.warn('refresh_token_reuse', { userId: reused[0].user_id });
      await revokeAllUserTokens(reused[0].user_id);
    }
    throw ApiError.unauthorized('Session is no longer valid, please log in again');
  }

  const { rows: users } = await query(`SELECT ${PUBLIC_USER_FIELDS} FROM users WHERE id = $1`, [
    rows[0].user_id,
  ]);
  const user = users[0];

  if (!user) {
    throw ApiError.unauthorized('User no longer exists');
  }

  if (user.status === 'suspended') {
    throw ApiError.forbidden('Your account has been suspended');
  }

  const tokens = await issueTokens(user);
  return { user, tokens };
};

export const logout = async (refreshToken) => {
  if (!refreshToken) return;

  await query(
    'UPDATE refresh_tokens SET revoked_at = NOW() WHERE token_hash = $1 AND revoked_at IS NULL',
    [hashToken(refreshToken)],
  );
};

export const getMe = async (userId) => {
  const { rows } = await query(`SELECT ${PUBLIC_USER_FIELDS} FROM users WHERE id = $1`, [userId]);

  if (!rows[0]) {
    throw ApiError.notFound('User not found');
  }

  return rows[0];
};