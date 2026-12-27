import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import multer from 'multer';
import { fileTypeFromFile } from 'file-type';
import ApiError from '../utils/ApiError.js';
import { UPLOAD_DIR } from '../utils/files.js';

const ALLOWED_TYPES = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
};

const storage = multer.diskStorage({
  destination: UPLOAD_DIR,
  filename: (req, file, cb) => {
    cb(null, `${Date.now()}-${crypto.randomUUID()}${ALLOWED_TYPES[file.mimetype]}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 2 * 1024 * 1024, files: 1 },
  fileFilter: (req, file, cb) => {
    if (!ALLOWED_TYPES[file.mimetype]) {
      return cb(ApiError.badRequest('Only JPG, PNG and WEBP images are allowed'));
    }
    return cb(null, true);
  },
});

const verifyImageContent = async (req, res, next) => {
  if (!req.file) {
    return next();
  }

  const detected = await fileTypeFromFile(req.file.path);

  if (!detected || detected.mime !== req.file.mimetype) {
    await fs.unlink(req.file.path).catch(() => {});
    return next(ApiError.badRequest('The uploaded file is not a valid image'));
  }

  return next();
};

export const uploadImage = (fieldName) => [upload.single(fieldName), verifyImageContent];