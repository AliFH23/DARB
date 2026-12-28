import { Router } from 'express';
import { estimate } from '../controllers/pricing.controller.js';
import validate from '../middleware/validate.js';
import { authenticate } from '../middleware/auth.js';
import { estimateQuerySchema } from '../validators/pricing.validator.js';

const router = Router();

router.use(authenticate);

router.get('/estimate', validate(estimateQuerySchema, 'query'), estimate);

export default router;