import Joi from 'joi';
import { CITIES } from '../utils/constants.js';

const DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/;

export const createTripSchema = Joi.object({
  truckId: Joi.number().integer().positive().required(),
  originCity: Joi.string().valid(...CITIES).required(),
  destinationCity: Joi.string().valid(...CITIES).invalid(Joi.ref('originCity')).required(),
  departureDate: Joi.string().pattern(DATE_ONLY).required(),
  flexDays: Joi.number().integer().min(0).max(7).default(1),
  availableCapacityKg: Joi.number().integer().min(1).max(60000).required(),
  minPrice: Joi.number().positive().precision(2).max(100000),
  note: Joi.string().trim().max(300).allow(''),
});

export const tripsQuerySchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(50).default(10),
  status: Joi.string().valid('active', 'cancelled', 'completed'),
});