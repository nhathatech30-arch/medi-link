// /api/admin/users — chỉ Admin.
import { Router } from 'express';
import { config } from '../../core/config.js';
import { limiter } from '../../core/security.js';
import { requireAdmin } from '../auth/middleware.js';
import * as controller from './controllers/users.controller.js';

export function createUsersRouter() {
  const router = Router();
  const sendLink = limiter({ windowMs: 15 * 60_000, limit: config.limits.sendLink });

  router.use(requireAdmin);
  router.get('/', controller.list);
  router.post('/', sendLink, controller.create);
  router.patch('/:id', controller.update);
  router.post('/:id/lock', controller.lock);
  router.post('/:id/unlock', controller.unlock);
  router.post('/:id/password', controller.setPassword);
  router.post('/:id/reset-password', sendLink, controller.resetPassword);
  router.post('/:id/resend-link', sendLink, controller.resendLink);
  return router;
}
