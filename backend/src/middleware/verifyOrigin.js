import env from '../config/env.js';
import ApiError from '../utils/ApiError.js';

const SAFE_METHODS = ['GET', 'HEAD', 'OPTIONS'];

const verifyOrigin = (req, res, next) => {
  if (SAFE_METHODS.includes(req.method)) {
    return next();
  }

  const origin = req.get('origin');

  if (origin && origin !== env.clientUrl) {
    return next(ApiError.forbidden('Request origin is not allowed'));
  }

  return next();
};

export default verifyOrigin;