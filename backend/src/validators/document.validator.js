import Joi from 'joi';

const DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/;
const DOCUMENT_TYPES = ['driver_license', 'truck_registration'];

export const submitDocumentSchema = Joi.object({
  type: Joi.string().valid(...DOCUMENT_TYPES).required(),
  expiresAt: Joi.string()
    .pattern(DATE_ONLY)
    .when('type', { is: 'driver_license', then: Joi.required() }),
});

export const adminDocumentsQuerySchema = Joi.object({
  status: Joi.string().valid('pending', 'approved', 'rejected'),
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(50).default(10),
});

export const reviewDocumentSchema = Joi.object({
  decision: Joi.string().valid('approved', 'rejected').required(),
  reason: Joi.string()
    .trim()
    .min(5)
    .max(300)
    .when('decision', { is: 'rejected', then: Joi.required(), otherwise: Joi.forbidden() }),
});