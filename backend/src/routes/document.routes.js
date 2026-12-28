import { Router } from 'express';
import * as documents from '../controllers/document.controller.js';
import validate from '../middleware/validate.js';
import { authenticate } from '../middleware/auth.js';
import { uploadDocument, discardFileOnError } from '../middleware/documentUpload.js';
import { idParamSchema } from '../validators/common.validator.js';
import { submitDocumentSchema } from '../validators/document.validator.js';

const router = Router();

router.use(authenticate);

router.post(
  '/',
  uploadDocument('file'),
  validate(submitDocumentSchema),
  documents.submit,
  discardFileOnError,
);
router.get('/mine', documents.listMine);
router.get('/:id/file', validate(idParamSchema, 'params'), documents.downloadFile);

export default router;