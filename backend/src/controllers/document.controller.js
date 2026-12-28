import * as documentService from '../services/document.service.js';
import { securityLog } from '../utils/logger.js';

export const submit = async (req, res) => {
  const data = await documentService.submit(req.user, req.body, req.file);
  res.status(201).json({ success: true, message: 'Document submitted for review', data });
};

export const listMine = async (req, res) => {
  const data = await documentService.listMine(req.user);
  res.json({ success: true, message: 'Documents retrieved', data });
};

export const downloadFile = async (req, res) => {
  const { filePath, mimeType } = await documentService.getFile(req.params.id, req.user);

  res.set({
    'Content-Type': mimeType,
    'Content-Disposition': 'attachment; filename="document"',
    'Cache-Control': 'private, no-store',
    'X-Content-Type-Options': 'nosniff',
  });
  res.sendFile(filePath);
};

export const adminList = async (req, res) => {
  const { items, meta } = await documentService.adminList(req.query);
  res.json({ success: true, message: 'Documents retrieved', data: items, meta });
};

export const review = async (req, res) => {
  const data = await documentService.review(req.params.id, req.user, req.body);

  securityLog.info('admin_action', {
    action: 'review_document',
    adminId: req.user.id,
    documentId: data.id,
    userId: data.user_id,
    decision: data.status,
  });

  res.json({ success: true, message: 'Document reviewed', data });
};