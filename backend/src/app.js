// Khởi tạo Express và đăng ký router của từng module.
import express from 'express';
import helmet from 'helmet';
import { config } from './core/config.js';
import { pool } from './core/db.js';
import { errorHandler, notFoundHandler } from './core/errors.js';
import { originCheck } from './core/security.js';
import { requireAuth, requirePasswordChanged } from './modules/auth/middleware.js';
import { createAuthRouter } from './modules/auth/routes.js';
import { createAdminContactRouter, createContactRouter } from './modules/contact/routes.js';
import { createAdminContentRouter, createPublicContentRouter } from './modules/content/routes.js';
import { createEventsRouter } from './modules/events/routes.js';
import { createMediaRouter } from './modules/media/routes.js';
import { createPartnersRouter } from './modules/partners/routes.js';
import { createUsersRouter } from './modules/users/routes.js';

export function createApp() {
  const app = express();
  app.set('trust proxy', config.trustProxy);
  app.use(helmet());

  // Ảnh tải lên: tên tệp ngẫu nhiên, đổi ảnh là đổi tên nên cho trình duyệt nhớ lâu.
  app.use(
    '/uploads',
    express.static(config.uploadDir, { fallthrough: true, immutable: true, maxAge: '365d', index: false }),
    notFoundHandler,
  );

  const api = express.Router();
  api.use((req, res, next) => {
    res.set('Cache-Control', 'no-store');
    next();
  });
  api.use(originCheck(config.allowedOrigins));
  api.use(express.json({ limit: '512kb' }));

  api.get('/health', async (req, res) => {
    await pool.query('SELECT 1');
    res.json({ ok: true });
  });
  api.use('/public/pages', createPublicContentRouter());
  api.use('/auth', createAuthRouter());
  api.use('/contact', createContactRouter());

  const admin = express.Router();
  admin.use(requireAuth, requirePasswordChanged);
  admin.use('/users', createUsersRouter());
  admin.use('/pages', createAdminContentRouter());
  admin.use('/media', createMediaRouter());
  admin.use('/events', createEventsRouter());
  admin.use('/partners', createPartnersRouter());
  admin.use('/contacts', createAdminContactRouter());
  api.use('/admin', admin);

  app.use('/api', api);
  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}
