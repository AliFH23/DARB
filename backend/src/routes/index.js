import { Router } from 'express';
import { sendSuccess } from '../utils/apiResponse.js';
import authRoutes from './auth.routes.js';
import userRoutes from './user.routes.js';
import categoryRoutes from './category.routes.js';
import truckRoutes from './truck.routes.js';
import shipmentRoutes from './shipment.routes.js';
import bidRoutes from './bid.routes.js';
import adminRoutes from './admin.routes.js';
import notificationRoutes from './notification.routes.js';
import ratingRoutes from './rating.routes.js';
import tripRoutes from './trip.routes.js';
import pricingRoutes from './pricing.routes.js';
import documentRoutes from './document.routes.js';
import impactRoutes from './impact.routes.js';


const router = Router();

router.get('/health', (req, res) => {
  sendSuccess(res, { message: 'DARB API is running' });
});

router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/categories', categoryRoutes);
router.use('/trucks', truckRoutes);
router.use('/shipments', shipmentRoutes);
router.use('/bids', bidRoutes);
router.use('/admin', adminRoutes);
router.use('/notifications', notificationRoutes);
router.use('/ratings', ratingRoutes);
router.use('/trips', tripRoutes);
router.use('/pricing', pricingRoutes);
router.use('/documents', documentRoutes);
router.use('/impact', impactRoutes);


export default router;