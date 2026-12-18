import { Router } from 'express';
import {
  getMyTrucks,
  createTruck,
  updateTruck,
  deleteTruck,
} from '../controllers/truck.controller.js';
import validate from '../middleware/validate.js';
import { authenticate } from '../middleware/auth.js';
import { uploadImage } from '../middleware/upload.js';
import { idParamSchema } from '../validators/common.validator.js';
import { createTruckSchema, updateTruckSchema } from '../validators/truck.validator.js';

const router = Router();

router.use(authenticate);

router.get('/mine', getMyTrucks);
router.post('/', uploadImage('image'), validate(createTruckSchema), createTruck);
router.patch(
  '/:id',
  validate(idParamSchema, 'params'),
  uploadImage('image'),
  validate(updateTruckSchema),
  updateTruck,
);
router.delete('/:id', validate(idParamSchema, 'params'), deleteTruck);

export default router;