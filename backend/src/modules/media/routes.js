// /api/admin/media
import { Router } from 'express';
import multer from 'multer';
import { mkdir } from 'node:fs/promises';
import { config } from '../../core/config.js';
import { HttpError } from '../../core/errors.js';
import * as controller from './controllers/media.controller.js';
import { tempDir } from './services/video.service.js';

export const MAX_UPLOAD_BYTES = 8 * 1024 * 1024;

const fields = { files: 1, fields: 5, fieldSize: 2000 };

// Video lớn nên ghi thẳng ra đĩa, không giữ trong bộ nhớ.
function videoUpload() {
  const single = multer({
    storage: multer.diskStorage({
      destination: (req, file, done) => {
        mkdir(tempDir(), { recursive: true }).then(() => done(null, tempDir()), done);
      },
    }),
    limits: { ...fields, fileSize: config.maxVideoMb * 1024 * 1024 },
  }).single('file');

  return (req, res, next) =>
    single(req, res, (err) => {
      if (err?.code === 'LIMIT_FILE_SIZE') {
        return next(new HttpError(413, 'too_large', `Video vượt quá ${config.maxVideoMb} MB.`));
      }
      return next(err);
    });
}

export function createMediaRouter() {
  const router = Router();
  const single = multer({
    storage: multer.memoryStorage(),
    limits: { ...fields, fileSize: MAX_UPLOAD_BYTES },
  }).single('file');

  router.get('/', controller.list);
  router.post('/', single, controller.upload);
  router.post('/video', videoUpload(), controller.uploadVideo);
  router.patch('/:id', controller.update);
  router.post('/:id/replace', single, controller.replace);
  router.delete('/:id', controller.remove);
  return router;
}
