import * as messageService from '../services/message.service.js';

export const listMessages = async (req, res) => {
  const { items, nextCursor, isOpen } = await messageService.list(req.params.id, req.user, req.query);
  res.json({ success: true, message: 'Messages retrieved', data: items, meta: { nextCursor, isOpen } });
};

export const sendMessage = async (req, res) => {
  const data = await messageService.send(req.params.id, req.user, req.body);
  res.status(201).json({ success: true, message: 'Message sent', data });
};

export const markMessagesRead = async (req, res) => {
  const data = await messageService.markRead(req.params.id, req.user);
  res.json({ success: true, message: 'Messages marked as read', data });
};