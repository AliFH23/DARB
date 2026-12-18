import Joi from 'joi';
import { passwordRule, phoneRule, cityRule } from './auth.validator.js';

export const updateProfileSchema = Joi.object({
  fullName: Joi.string().trim().min(3).max(100),
  phone: phoneRule,
  city: cityRule,
});

export const changePasswordSchema = Joi.object({
  currentPassword: Joi.string().required(),
  newPassword: passwordRule
    .required()
    .invalid(Joi.ref('currentPassword'))
    .messages({ 'any.invalid': 'New password must be different from the current password' }),
});