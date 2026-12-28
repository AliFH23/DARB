import { Router } from 'express';
import * as impact from '../controllers/impact.controller.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

router.get('/', impact.getPublic);
router.get('/me', authenticate, impact.getMine);

export default router;