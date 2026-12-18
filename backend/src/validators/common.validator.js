import Joi from 'joi';

export const idParamSchema = Joi.object({
  id: Joi.number().integer().positive().required(),
});

export const paginationFields = {
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(50).default(10),
  search: Joi.string().trim().allow('').max(100).default(''),
};

export const listQuerySchema = Joi.object(paginationFields);