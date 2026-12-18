import fs from 'node:fs/promises';
import ApiError from '../utils/ApiError.js';

const validate = (schema, property = 'body') => async (req, res, next) => {
  const { value, error } = schema.validate(req[property] ?? {}, {
    abortEarly: false,
    stripUnknown: true,
  });

  if (error) {
    if (req.file) {
      await fs.unlink(req.file.path).catch(() => {});
    }

    const errors = error.details.map((detail) => ({
      field: detail.path.join('.'),
      message: detail.message.replace(/"/g, ''),
    }));
    return next(ApiError.badRequest('Validation failed', errors));
  }

  Object.defineProperty(req, property, {
    value,
    writable: true,
    enumerable: true,
    configurable: true,
  });

  return next();
};

export default validate;