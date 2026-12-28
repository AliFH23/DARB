import { Router } from 'express';
import * as ratings from '../controllers/rating.controller.js';
import validate from '../middleware/validate.js';
import { authenticate } from '../middleware/auth.js';
import { idParamSchema } from '../validators/common.validator.js';
import { createRatingSchema, ratingsQuerySchema } from '../validators/rating.validator.js';

const router = Router();
const withId = validate(idParamSchema, 'params');

router.use(authenticate);

router.post('/shipments/:id', withId, validate(createRatingSchema), ratings.create);
router.get('/users/:id', withId, validate(ratingsQuerySchema, 'query'), ratings.listForUser);

export default router;