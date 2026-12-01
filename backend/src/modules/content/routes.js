// /api/public/pages (công khai) và /api/admin/pages (cần đăng nhập).
import { Router } from 'express';
import * as controller from './controllers/content.controller.js';

export function createPublicContentRouter() {
  const router = Router();
  router.get('/:page', controller.publicPage);
  return router;
}

export function createAdminContentRouter() {
  const router = Router();
  router.get('/:page', controller.adminPage);
  router.put('/:page/blocks/:key', controller.save);
  router.get('/:page/blocks/:key/revisions', controller.revisions);
  router.post('/:page/blocks/:key/revisions/:revisionId/restore', controller.restore);
  return router;
}
