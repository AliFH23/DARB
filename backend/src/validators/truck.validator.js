import Joi from 'joi';

const categoryId = Joi.number().integer().positive();
const plateNumber = Joi.string()
  .trim()
  .pattern(/^\d{1,2}-\d{3,6}$/)
  .messages({ 'string.pattern.base': 'Plate number must look like 10-12345' });
const model = Joi.string().trim().allow('').max(100);
const capacityKg = Joi.number().integer().min(1).max(60000);

export const createTruckSchema = Joi.object({
  categoryId: categoryId.required(),
  plateNumber: plateNumber.required(),
  model,
  capacityKg: capacityKg.required(),
});

export const updateTruckSchema = Joi.object({
  categoryId,
  plateNumber,
  model,
  capacityKg,
  isActive: Joi.boolean(),
});