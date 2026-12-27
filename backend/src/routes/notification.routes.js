import { Router } from 'express';
import * as notifications from '../controllers/notification.controller.js';
import validate from '../middleware/validate.js';
import { authenticate } from '../middleware/auth.js';
import { idParamSchema } from '../validators/common.validator.js';
import { notificationsQuerySchema } from '../validators/notification.validator.js';

const router = Router();

router.use(authenticate);

router.get('/', validate(notificationsQuerySchema, 'query'), notifications.list);
router.get('/unread-count', notifications.unreadCount);
router.get('/stream', notifications.stream);
router.patch('/read-all', notifications.markAllRead);
router.patch('/:id/read', validate(idParamSchema, 'params'), notifications.markRead);

export default router;