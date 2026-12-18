import Joi from 'joi';

const name = Joi.string().trim().min(2).max(50);
const description = Joi.string().trim().allow('').max(500);

export const createCategorySchema = Joi.object({
  name: name.required(),
  description,
});

export const updateCategorySchema = Joi.object({
  name,
  description,
}).min(1);