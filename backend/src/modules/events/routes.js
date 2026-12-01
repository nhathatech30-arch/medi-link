// /api/admin/events
import { Router } from 'express';
import * as controller from './controllers/events.controller.js';

export function createEventsRouter() {
  const router = Router();
  router.get('/', controller.list);
  router.post('/', controller.create);
  router.put('/order', controller.reorder);
  router.put('/:id', controller.update);
  router.delete('/:id', controller.remove);
  return router;
}
