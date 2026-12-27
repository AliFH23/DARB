import Joi from 'joi';
import { paginationFields } from './common.validator.js';
import { cityRule } from './auth.validator.js';
import { createShipmentSchema, updateShipmentSchema } from './shipment.validator.js';
import { createBidSchema } from './bid.validator.js';
import { SHIPMENT_STATUSES } from '../utils/shipmentStatus.js';

const id = Joi.number().integer().positive();

export const usersQuerySchema = Joi.object({
  ...paginationFields,
  role: Joi.string().valid('user', 'admin'),
  status: Joi.string().valid('active', 'suspended'),
  isVerified: Joi.boolean(),
});

export const updateUserStatusSchema = Joi.object({
  status: Joi.string().valid('active', 'suspended').required(),
});

export const verifyUserSchema = Joi.object({
  isVerified: Joi.boolean().required(),
});

export const adminShipmentsQuerySchema = Joi.object({
  ...paginationFields,
  status: Joi.string().valid(...SHIPMENT_STATUSES),
  origin: cityRule,
  destination: cityRule,
});

export const adminCreateShipmentSchema = createShipmentSchema.keys({
  shipperId: id.required(),
});

export const adminUpdateShipmentSchema = updateShipmentSchema.keys({
  status: Joi.string().valid(...SHIPMENT_STATUSES),
});

export const adminBidsQuerySchema = Joi.object({
  ...paginationFields,
  status: Joi.string().valid('pending', 'accepted', 'rejected'),
  shipmentId: id,
});

export const adminCreateBidSchema = createBidSchema.keys({
  shipmentId: id.required(),
  carrierId: id.required(),
});

export const adminUpdateBidSchema = Joi.object({
  amount: Joi.number().positive().precision(2).max(100000),
  note: Joi.string().trim().allow('').max(500),
  status: Joi.string().valid('pending', 'rejected'),
}).min(1);



export const updateCommissionSchema = Joi.object({
  commissionRate: Joi.number().min(0).max(0.2).precision(4).required(),
});