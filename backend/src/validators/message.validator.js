import Joi from 'joi';

export const sendMessageSchema = Joi.object({
  body: Joi.string().trim().min(1).max(1000).required(),
});

export const messagesQuerySchema = Joi.object({
  before: Joi.number().integer().positive(),
  limit: Joi.number().integer().min(1).max(50).default(30),
});