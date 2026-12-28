import { Router } from 'express';
import * as trips from '../controllers/trip.controller.js';
import validate from '../middleware/validate.js';
import { authenticate } from '../middleware/auth.js';
import { idParamSchema } from '../validators/common.validator.js';
import { createTripSchema, tripsQuerySchema } from '../validators/trip.validator.js';

const router = Router();
const withId = validate(idParamSchema, 'params');
const withPaging = validate(tripsQuerySchema, 'query');

router.use(authenticate);

router.post('/', validate(createTripSchema), trips.create);
router.get('/mine', withPaging, trips.listMine);
router.get('/for-shipment/:id', withId, trips.getForShipment);
router.get('/:id/matches', withId, withPaging, trips.getMatches);
router.patch('/:id/cancel', withId, trips.cancel);

export default router;