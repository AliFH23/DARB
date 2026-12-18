import { Router } from 'express';
import { sendSuccess } from '../utils/apiResponse.js';
import categoryRoutes from './category.routes.js';

const router = Router();

router.get('/health', (req, res) => {
  sendSuccess(res, { message: 'DARB API is running' });
});

router.use('/categories', categoryRoutes);

export default router;