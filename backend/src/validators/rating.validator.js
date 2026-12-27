import Joi from 'joi';

export const createRatingSchema = Joi.object({
  score: Joi.number().integer().strict().min(1).max(5).required(),
  comment: Joi.string().trim().max(500).allow(''),
});

export const ratingsQuerySchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(50).default(10),
});