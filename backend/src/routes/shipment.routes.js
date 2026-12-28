import { Router } from 'express';
import {
  getOpenShipments,
  getMyShipments,
  getAssignedShipments,
  getShipment,
  createShipment,
  updateShipment,
  cancelShipment,
  startShipment,
  regenerateOtp,
  verifyDelivery,
  getShipmentBids,
  createBid,
} from '../controllers/shipment.controller.js';
import validate from '../middleware/validate.js';
import { authenticate } from '../middleware/auth.js';
import { uploadImage } from '../middleware/upload.js';
import { idParamSchema } from '../validators/common.validator.js';
import {
  createShipmentSchema,
  updateShipmentSchema,
  openShipmentsQuerySchema,
  myShipmentsQuerySchema,
  verifyDeliverySchema,
} from '../validators/shipment.validator.js';
import { createBidSchema } from '../validators/bid.validator.js';
import { otpLimiter, messageLimiter } from '../middleware/rateLimit.js';
import { getShipmentEvents } from '../controllers/event.controller.js';
import { listMessages, sendMessage, markMessagesRead } from '../controllers/message.controller.js';
import { sendMessageSchema, messagesQuerySchema } from '../validators/message.validator.js';





const router = Router();
const withId = validate(idParamSchema, 'params');

router.use(authenticate);

router.get('/open', validate(openShipmentsQuerySchema, 'query'), getOpenShipments);
router.get('/mine', validate(myShipmentsQuerySchema, 'query'), getMyShipments);
router.get('/assigned', validate(myShipmentsQuerySchema, 'query'), getAssignedShipments);
router.get('/:id/events', withId, getShipmentEvents);
router.get('/:id/messages', withId, validate(messagesQuerySchema, 'query'), listMessages);
router.post('/:id/messages', withId, messageLimiter, validate(sendMessageSchema), sendMessage);
router.patch('/:id/messages/read', withId, markMessagesRead);


router.post('/', uploadImage('image'), validate(createShipmentSchema), createShipment);
router.get('/:id', withId, getShipment);
router.patch('/:id', withId, uploadImage('image'), validate(updateShipmentSchema), updateShipment);

router.patch('/:id/cancel', withId, cancelShipment);
router.patch('/:id/start', withId, startShipment);
router.post('/:id/regenerate-otp', withId, regenerateOtp);
router.post('/:id/verify-delivery', withId, otpLimiter, validate(verifyDeliverySchema), verifyDelivery);

router.get('/:id/bids', withId, getShipmentBids);
router.post('/:id/bids', withId, validate(createBidSchema), createBid);

export default router;