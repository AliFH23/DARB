import { Router } from 'express';
import { updateProfile, changePassword } from '../controllers/user.controller.js';
import validate from '../middleware/validate.js';
import { authenticate } from '../middleware/auth.js';
import { uploadImage } from '../middleware/upload.js';
import { updateProfileSchema, changePasswordSchema } from '../validators/user.validator.js';

const router = Router();

router.use(authenticate);

router.patch('/me', uploadImage('avatar'), validate(updateProfileSchema), updateProfile);
router.patch('/me/password', validate(changePasswordSchema), changePassword);

export default router;