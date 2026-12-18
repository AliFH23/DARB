import Joi from 'joi';
import { cityRule } from './auth.validator.js';
import { paginationFields } from './common.validator.js';
import { SHIPMENT_STATUSES } from '../utils/shipmentStatus.js';

const pickupDate = Joi.string()
  .pattern(/^\d{4}-\d{2}-\d{2}$/)
  .custom((value, helpers) =>
    value < new Date().toLocaleDateString('en-CA')
      ? helpers.message('Pickup date cannot be in the past')
      : value,
  );

const fields = {
  title: Joi.string().trim().min(3).max(150),
  description: Joi.string().trim().allow('').max(1000),
  cargoWeightKg: Joi.number().integer().min(1).max(60000),
  originCity: cityRule,
  destinationCity: cityRule
    .invalid(Joi.ref('originCity'))
    .messages({ 'any.invalid': 'Destination must be different from origin' }),
  pickupDate,
  budget: Joi.number().positive().precision(2).max(100000),
  categoryId: Joi.number().integer().positive(),
};

export const createShipmentSchema = Joi.object({
  ...fields,
  title: fields.title.required(),
  cargoWeightKg: fields.cargoWeightKg.required(),
  originCity: fields.originCity.required(),
  destinationCity: fields.destinationCity.required(),
  pickupDate: fields.pickupDate.required(),
});

export const updateShipmentSchema = Joi.object(fields);

export const openShipmentsQuerySchema = Joi.object({
  ...paginationFields,
  origin: cityRule,
  destination: cityRule,
  categoryId: Joi.number().integer().positive(),
});

export const myShipmentsQuerySchema = Joi.object({
  ...paginationFields,
  status: Joi.string().valid(...SHIPMENT_STATUSES),
});

export const verifyDeliverySchema = Joi.object({
  otp: Joi.string()
    .pattern(/^\d{4}$/)
    .required()
    .messages({ 'string.pattern.base': 'OTP must be exactly 4 digits' }),
});