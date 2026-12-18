import { Router } from 'express';
import { getMyBids, acceptBid, withdrawBid } from '../controllers/bid.controller.js';
import validate from '../middleware/validate.js';
import { authenticate } from '../middleware/auth.js';
import { idParamSchema } from '../validators/common.validator.js';
import { myBidsQuerySchema } from '../validators/bid.validator.js';

const router = Router();
const withId = validate(idParamSchema, 'params');

router.use(authenticate);

router.get('/mine', validate(myBidsQuerySchema, 'query'), getMyBids);
router.post('/:id/accept', withId, acceptBid);
router.delete('/:id', withId, withdrawBid);

export default router;