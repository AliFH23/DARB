import * as notificationService from '../services/notification.service.js';
import * as realtime from '../services/realtime.service.js';
import ApiError from '../utils/ApiError.js';

const STREAM_LIFETIME_MS = 15 * 60 * 1000;

export const list = async (req, res) => {
  const { items, meta } = await notificationService.list(req.user.id, req.query);
  res.json({ success: true, message: 'Notifications retrieved', data: items, meta });
};

export const unreadCount = async (req, res) => {
  const data = await notificationService.unreadCount(req.user.id);
  res.json({ success: true, message: 'Unread count retrieved', data });
};

export const markRead = async (req, res) => {
  const data = await notificationService.markRead(req.params.id, req.user.id);
  res.json({ success: true, message: 'Notification marked as read', data });
};

export const markAllRead = async (req, res) => {
  const data = await notificationService.markAllRead(req.user.id);
  res.json({ success: true, message: 'All notifications marked as read', data });
};

export const stream = (req, res) => {
  const userId = req.user.id;

  if (!realtime.canSubscribe(userId)) {
    throw ApiError.tooManyRequests('Too many open notification streams');
  }

  res.set({
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache, no-transform',
    Connection: 'keep-alive',
    'X-Accel-Buffering': 'no',
  });
  res.flushHeaders();

  realtime.subscribe(userId, res);
  res.write('event: ready\ndata: {}\n\n');

  const lifetime = setTimeout(() => res.end(), STREAM_LIFETIME_MS);

  req.on('close', () => {
    clearTimeout(lifetime);
    realtime.unsubscribe(userId, res);
  });
};