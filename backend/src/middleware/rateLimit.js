import { rateLimit } from 'express-rate-limit';
import env from '../config/env.js';
import ApiError from '../utils/ApiError.js';

const createLimiter = ({ windowMinutes, max, message, keyGenerator }) =>
  rateLimit({
    windowMs: windowMinutes * 60 * 1000,
    limit: max,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    ...(keyGenerator && { keyGenerator }),
    skip: (req) => env.nodeEnv === 'test' && req.get('x-test-rate-limit') !== 'on',
    handler: (req, res, next) => next(ApiError.tooManyRequests(message)),
  });

export const loginLimiter = createLimiter({
  windowMinutes: 15,
  max: 5,
  message: 'Too many login attempts. Try again in 15 minutes.',
});

export const registerLimiter = createLimiter({
  windowMinutes: 60,
  max: 5,
  message: 'Too many accounts created from this network. Try again later.',
});

export const otpLimiter = createLimiter({
  windowMinutes: 15,
  max: 10,
  message: 'Too many delivery code attempts. Try again later.',
});

export const messageLimiter = createLimiter({
  windowMinutes: 1,
  max: 20,
  message: 'You are sending messages too fast. Please slow down.',
  keyGenerator: (req) => `user:${req.user.id}`,
});

export const apiLimiter = createLimiter({
  windowMinutes: 15,
  max: 300,
  message: 'Too many requests. Please try again later.',
});