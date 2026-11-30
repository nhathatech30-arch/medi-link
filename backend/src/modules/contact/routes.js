// /api/contact (công khai) và /api/admin/contacts (cần đăng nhập).
import { Router } from 'express';
import { config } from '../../core/config.js';
import { limiter } from '../../core/security.js';
import * as controller from './controllers/contact.controller.js';

export function createContactRouter() {
  const router = Router();
  const submitLimit = limiter({
    windowMs: 10 * 60_000,
    limit: config.limits.contact,
    message: 'Bạn đã gửi nhiều yêu cầu. Vui lòng thử lại sau ít phút hoặc gọi cho chúng tôi.',
  });
  router.post('/', submitLimit, controller.submit);
  return router;
}

export function createAdminContactRouter() {
  const router = Router();
  router.get('/', controller.list);
  router.get('/settings', controller.getSettings);
  router.put('/settings', controller.saveSettings);
  router.patch('/:id', controller.update);
  router.post('/:id/resend', controller.resend);
  router.delete('/:id', controller.remove);
  return router;
}
