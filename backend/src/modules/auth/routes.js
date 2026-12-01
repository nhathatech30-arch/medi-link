// /api/auth
import { Router } from 'express';
import { config } from '../../core/config.js';
import { limiter } from '../../core/security.js';
import { requireAuth } from './middleware.js';
import * as controller from './controllers/auth.controller.js';

const MINUTE = 60_000;
const emailKey = (req) => String(req.body?.email ?? '').trim().toLowerCase().slice(0, 254);

export function createAuthRouter() {
  const { limits } = config;
  const router = Router();
  const loginPerIp = limiter({ windowMs: 15 * MINUTE, limit: limits.loginPerIp, skipSuccessfulRequests: true });
  const loginPerEmail = limiter({
    windowMs: 15 * MINUTE,
    limit: limits.login,
    key: emailKey,
    skipSuccessfulRequests: true,
  });
  const forgotPerIp = limiter({ windowMs: 15 * MINUTE, limit: limits.forgot });
  const forgotPerEmail = limiter({ windowMs: 60 * MINUTE, limit: limits.forgotPerEmail, key: emailKey, perIp: false });
  const tokenLimit = limiter({ windowMs: 15 * MINUTE, limit: limits.token });

  router.post('/login', loginPerIp, loginPerEmail, controller.login);
  router.post('/logout', controller.logout);
  router.get('/me', requireAuth, controller.me);
  router.post('/forgot', forgotPerIp, forgotPerEmail, controller.forgot);
  router.post('/password/check', tokenLimit, controller.checkToken);
  router.post('/password/set', tokenLimit, controller.setPassword);
  router.post('/password/change', requireAuth, loginPerIp, controller.changePassword);
  return router;
}
