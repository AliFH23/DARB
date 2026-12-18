import crypto from 'node:crypto';
import multer from 'multer';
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
  limits: { fileSize: 2 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (!ALLOWED_TYPES[file.mimetype]) {
      return cb(ApiError.badRequest('Only JPG, PNG and WEBP images are allowed'));
    }
    return cb(null, true);
  },
});

export const uploadImage = (fieldName) => upload.single(fieldName);