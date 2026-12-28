import path from 'node:path';
import { query, withTransaction } from '../config/db.js';
import ApiError from '../utils/ApiError.js';
import { getOffset, splitTotal, buildMeta } from '../utils/pagination.js';
import { createFilterBuilder } from '../utils/filters.js';
import { PRIVATE_DOCUMENTS_DIR } from '../middleware/documentUpload.js';

const PUBLIC_COLUMNS = `id, user_id, type, expires_at, status, rejection_reason, reviewed_at, created_at`;

export const submit = async (viewer, { type, expiresAt }, file) => {
  if (!file) {
    throw ApiError.badRequest('Please attach the document');
  }

  if (expiresAt) {
    const { rows } = await query('SELECT $1::date > CURRENT_DATE AS valid', [expiresAt]);

    if (!rows[0].valid) {
      throw ApiError.badRequest('This document has already expired');
    }
  }

  const { rows: pending } = await query(
    `SELECT id FROM verification_documents WHERE user_id = $1 AND type = $2 AND status = 'pending'`,
    [viewer.id, type],
  );

  if (pending[0]) {
    throw ApiError.conflict('You already have a pending document of this type');
  }

  const { rows } = await query(
    `INSERT INTO verification_documents (user_id, type, file_name, mime_type, expires_at)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING ${PUBLIC_COLUMNS}`,
    [viewer.id, type, file.filename, file.mimetype, expiresAt ?? null],
  );

  return rows[0];
};

export const listMine = async (viewer) => {
  const { rows } = await query(
    `SELECT ${PUBLIC_COLUMNS} FROM verification_documents
     WHERE user_id = $1 ORDER BY created_at DESC`,
    [viewer.id],
  );

  return rows;
};

export const getFile = async (id, viewer) => {
  const { rows } = await query(
    'SELECT user_id, file_name, mime_type FROM verification_documents WHERE id = $1',
    [id],
  );
  const document = rows[0];

  if (!document || (document.user_id !== viewer.id && viewer.role !== 'admin')) {
    throw ApiError.notFound('Document not found');
  }

  return {
    filePath: path.join(PRIVATE_DOCUMENTS_DIR, path.basename(document.file_name)),
    mimeType: document.mime_type,
  };
};

export const adminList = async ({ status, page, limit }) => {
  const filters = createFilterBuilder();
  filters.add('d.status = ?', status);

  const limitParam = filters.nextParam(limit);
  const offsetParam = filters.nextParam(getOffset(page, limit));

  const { rows } = await query(
    `SELECT d.id, d.user_id, d.type, d.expires_at, d.status, d.rejection_reason,
            d.reviewed_at, d.created_at,
            u.full_name AS user_name, u.email AS user_email, u.is_verified AS user_verified,
            COUNT(*) OVER()::int AS total_count
     FROM verification_documents d
     JOIN users u ON u.id = d.user_id
     ${filters.where()}
     ORDER BY d.created_at ASC
     LIMIT ${limitParam} OFFSET ${offsetParam}`,
    filters.params,
  );

  const { items, total } = splitTotal(rows);
  return { items, meta: buildMeta({ page, limit, total }) };
};

export const review = async (id, admin, { decision, reason }) =>
  withTransaction(async (client) => {
    const { rows } = await client.query(
      'SELECT id, user_id, type, status FROM verification_documents WHERE id = $1 FOR UPDATE',
      [id],
    );
    const document = rows[0];

    if (!document) {
      throw ApiError.notFound('Document not found');
    }

    if (document.user_id === admin.id) {
      throw ApiError.forbidden('You cannot review your own document');
    }

    if (document.status !== 'pending') {
      throw ApiError.conflict('This document has already been reviewed');
    }

    const { rows: updated } = await client.query(
      `UPDATE verification_documents
       SET status = $1, rejection_reason = $2, reviewed_by = $3, reviewed_at = NOW()
       WHERE id = $4
       RETURNING ${PUBLIC_COLUMNS}`,
      [decision, reason ?? null, admin.id, id],
    );

    if (decision === 'approved' && document.type === 'driver_license') {
      await client.query('UPDATE users SET is_verified = TRUE WHERE id = $1', [document.user_id]);
    }

    await client.query(
      'INSERT INTO notifications (user_id, type, metadata) VALUES ($1, $2, $3)',
      [
        document.user_id,
        decision === 'approved' ? 'document_approved' : 'document_rejected',
        { documentType: document.type, ...(reason && { reason }) },
      ],
    );

    return updated[0];
  });