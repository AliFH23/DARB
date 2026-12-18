import Joi from 'joi';
import { CITIES } from '../utils/constants.js';

const email = Joi.string().trim().lowercase().email({ tlds: { allow: false } }).max(255).required();

export const passwordRule = Joi.string()
  .min(8)
  .max(64)
  .pattern(/^(?=.*[A-Za-z])(?=.*\d)/)
  .messages({ 'string.pattern.base': 'Password must contain at least one letter and one number' });

export const phoneRule = Joi.string()
  .trim()
  .pattern(/^07[789]\d{7}$/)
  .messages({ 'string.pattern.base': 'Phone must be a valid Jordanian number (07XXXXXXXX)' });

export const cityRule = Joi.string().valid(...CITIES);

export const registerSchema = Joi.object({
  fullName: Joi.string().trim().min(3).max(100).required(),
  email,
  password: passwordRule.required(),
  phone: phoneRule,
  city: cityRule,
});

export const loginSchema = Joi.object({
  email,
  password: Joi.string().required(),
});