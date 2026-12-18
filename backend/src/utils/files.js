import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export const UPLOAD_DIR = path.join(__dirname, '..', '..', 'uploads');

export const toPublicUrl = (file) => (file ? `/uploads/${file.filename}` : undefined);

export const deleteUploadedFile = async (publicUrl) => {
  if (!publicUrl?.startsWith('/uploads/')) return;
  await fs.unlink(path.join(UPLOAD_DIR, path.basename(publicUrl))).catch(() => {});
};