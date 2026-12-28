import { Router } from 'express';
import * as admin from '../controllers/admin.controller.js';
import validate from '../middleware/validate.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { uploadImage } from '../middleware/upload.js';
import { idParamSchema } from '../validators/common.validator.js';
import {
  usersQuerySchema,
  updateUserStatusSchema,
  verifyUserSchema,
  adminShipmentsQuerySchema,
  adminCreateShipmentSchema,
  adminUpdateShipmentSchema,
  adminBidsQuerySchema,
  adminCreateBidSchema,
  adminUpdateBidSchema,
    updateCommissionSchema,
} from '../validators/admin.validator.js';
import * as settings from '../controllers/settings.controller.js';
import * as documents from '../controllers/document.controller.js';
import { adminDocumentsQuerySchema, reviewDocumentSchema } from '../validators/document.validator.js';
import { getAnalytics } from '../controllers/analytics.controller.js';
import { analyticsQuerySchema } from '../validators/analytics.validator.js';



const router = Router();
const withId = validate(idParamSchema, 'params');

router.use(authenticate, authorize('admin'));

router.get('/stats', admin.getStats);

router.get('/users', validate(usersQuerySchema, 'query'), admin.getUsers);
router.get('/users/:id', withId, admin.getUser);
router.patch('/users/:id/status', withId, validate(updateUserStatusSchema), admin.updateUserStatus);
router.patch('/users/:id/verify', withId, validate(verifyUserSchema), admin.verifyUser);

router.get('/shipments', validate(adminShipmentsQuerySchema, 'query'), admin.getShipments);
router.get('/shipments/:id', withId, admin.getShipment);
router.post(
  '/shipments',
  uploadImage('image'),
  validate(adminCreateShipmentSchema),
  admin.createShipment,
);
router.patch(
  '/shipments/:id',
  withId,
  uploadImage('image'),
  validate(adminUpdateShipmentSchema),
  admin.updateShipment,
);
router.delete('/shipments/:id', withId, admin.deleteShipment);

router.get('/bids', validate(adminBidsQuerySchema, 'query'), admin.getBids);
router.post('/bids', validate(adminCreateBidSchema), admin.createBid);
router.patch('/bids/:id', withId, validate(adminUpdateBidSchema), admin.updateBid);
router.delete('/bids/:id', withId, admin.deleteBid);

router.get('/settings', settings.getSettings);
router.patch('/settings/commission', validate(updateCommissionSchema), settings.updateCommission);

router.get('/documents', validate(adminDocumentsQuerySchema, 'query'), documents.adminList);
router.patch('/documents/:id/review', withId, validate(reviewDocumentSchema), documents.review);

router.get('/analytics', validate(analyticsQuerySchema, 'query'), getAnalytics);

export default router;