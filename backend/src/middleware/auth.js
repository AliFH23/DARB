import { query } from '../config/db.js';
import ApiError from '../utils/ApiError.js';
import { verifyAccessToken } from '../utils/tokens.js';
import { ACCESS_COOKIE } from '../utils/cookies.js';

export const authenticate = async (req, res, next) => {
  const header = req.headers.authorization;
  const token =
    req.cookies?.[ACCESS_COOKIE] || (header?.startsWith('Bearer ') ? header.slice(7) : null);

  if (!token) {
    throw ApiError.unauthorized('Authentication required');
  }

  let payload;
  try {
    payload = verifyAccessToken(token);
  } catch (error) {
    throw ApiError.unauthorized(
      error.name === 'TokenExpiredError' ? 'Access token expired' : 'Invalid access token',
    );
  }

  const { rows } = await query('SELECT id, role, status FROM users WHERE id = $1', [
    Number(payload.sub),
  ]);
  const user = rows[0];

  if (!user) {
    throw ApiError.unauthorized('User no longer exists');
  }

  if (user.status === 'suspended') {
    throw ApiError.forbidden('Your account has been suspended');
  }

  req.user = { id: user.id, role: user.role };
  next();
};

export const authorize = (...roles) => (req, res, next) => {
  if (!req.user || !roles.includes(req.user.role)) {
    return next(ApiError.forbidden('You do not have permission to perform this action'));
  }
  return next();
};