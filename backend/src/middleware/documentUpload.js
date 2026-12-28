import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import multer from 'multer';
import { fileTypeFromFile } from 'file-type';
import env from '../config/env.js';
import ApiError from '../utils/ApiError.js';

const EXTENSIONS = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'application/pdf': '.pdf',
};

export const PRIVATE_DOCUMENTS_DIR = path.resolve(
  process.cwd(),
  env.nodeEnv === 'test' ? 'private_uploads_test' : 'private_uploads',
  'documents',
);

fs.mkdirSync(PRIVATE_DOCUMENTS_DIR, { recursive: true });

const storage = multer.diskStorage({
  destination: PRIVATE_DOCUMENTS_DIR,
  filename: (req, file, cb) => cb(null, `${crypto.randomUUID()}${EXTENSIONS[file.mimetype]}`),
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  fileFilter: (req, file, cb) => {
    if (!EXTENSIONS[file.mimetype]) {
      return cb(ApiError.badRequest('Only JPG, PNG or PDF documents are allowed'));
    }
    cb(null, true);
  },
});

const removeFile = (file) => {
  if (file) {
    fs.promises.unlink(file.path).catch(() => {});
  }
};

const verifyDocumentContent = async (req, res, next) => {
  if (!req.file) {
    return next();
  }

  const detected = await fileTypeFromFile(req.file.path);

  if (!detected || detected.mime !== req.file.mimetype) {
    removeFile(req.file);
    return next(ApiError.badRequest('The uploaded file is not a valid document'));
  }

  next();
};

export const uploadDocument = (fieldName) => [upload.single(fieldName), verifyDocumentContent];

export const discardFileOnError = (error, req, res, next) => {
  removeFile(req.file);
  next(error);
};