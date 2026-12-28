import Joi from 'joi';

export const analyticsQuerySchema = Joi.object({
  days: Joi.number().integer().valid(7, 30, 90, 365).default(30),
});