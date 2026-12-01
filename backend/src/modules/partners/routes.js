// /api/admin/partners — không xoá đối tác, chỉ ẩn.
import { Router } from 'express';
import * as controller from './controllers/partners.controller.js';

export function createPartnersRouter() {
  const router = Router();
  router.get('/', controller.list);
  router.post('/', controller.create);
  router.put('/order', controller.reorder);
  router.put('/:id', controller.update);
  return router;
}
