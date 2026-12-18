import Joi from 'joi';
import { paginationFields } from './common.validator.js';

export const createBidSchema = Joi.object({
  amount: Joi.number().positive().precision(2).max(100000).required(),
  note: Joi.string().trim().allow('').max(500),
  truckId: Joi.number().integer().positive().required(),
});

export const myBidsQuerySchema = Joi.object({
  ...paginationFields,
  status: Joi.string().valid('pending', 'accepted', 'rejected'),
});