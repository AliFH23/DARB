import crypto from 'node:crypto';

export const MAX_OTP_ATTEMPTS = 5;

export const generateOtp = () => crypto.randomInt(0, 10000).toString().padStart(4, '0');