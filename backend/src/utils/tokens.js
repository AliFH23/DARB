import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import env from '../config/env.js';

const ALGORITHM = 'HS256';
const ISSUER = 'darb-api';

export const signAccessToken = (user) =>
  jwt.sign({ sub: String(user.id), role: user.role }, env.jwt.accessSecret, {
    algorithm: ALGORITHM,
    issuer: ISSUER,
    expiresIn: `${env.jwt.accessTtlMinutes}m`,
  });

export const signRefreshToken = (user) =>
  jwt.sign({ sub: String(user.id), jti: crypto.randomUUID() }, env.jwt.refreshSecret, {
    algorithm: ALGORITHM,
    issuer: ISSUER,
    expiresIn: `${env.jwt.refreshTtlDays}d`,
  });

export const verifyAccessToken = (token) =>
  jwt.verify(token, env.jwt.accessSecret, { algorithms: [ALGORITHM], issuer: ISSUER });

export const verifyRefreshToken = (token) =>
  jwt.verify(token, env.jwt.refreshSecret, { algorithms: [ALGORITHM], issuer: ISSUER });

export const hashToken = (token) => crypto.createHash('sha256').update(token).digest('hex');