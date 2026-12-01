import { config } from '../../core/config.js';
import { forbidden, HttpError, unauthorized } from '../../core/errors.js';
import { userForSession } from './services/auth.service.js';

export const SESSION_COOKIE = 'ml_session';

export function readCookie(req, name) {
  for (const part of (req.headers.cookie || '').split(';')) {
    const eq = part.indexOf('=');
    if (eq > 0 && part.slice(0, eq).trim() === name) return part.slice(eq + 1).trim();
  }
  return null;
}

const cookieOptions = () => ({ httpOnly: true, sameSite: 'strict', secure: config.cookieSecure, path: '/' });

export function setSessionCookie(res, token) {
  res.cookie(SESSION_COOKIE, token, { ...cookieOptions(), maxAge: config.sessionTtlMs });
}

export function clearSessionCookie(res) {
  res.clearCookie(SESSION_COOKIE, cookieOptions());
}

export async function requireAuth(req, res, next) {
  const token = readCookie(req, SESSION_COOKIE);
  const user = token ? await userForSession(token) : null;
  if (!user) return next(unauthorized('Phiên đăng nhập đã hết, vui lòng đăng nhập lại.'));
  req.user = user;
  req.sessionToken = token;
  return next();
}

// Còn dùng mật khẩu tạm thì chỉ được xem mình là ai, đổi mật khẩu và đăng xuất.
export function requirePasswordChanged(req, res, next) {
  return req.user.must_change_password
    ? next(new HttpError(403, 'password_change_required', 'Hãy đổi mật khẩu tạm trước khi tiếp tục.'))
    : next();
}

export function requireAdmin(req, res, next) {
  return req.user?.role === 'admin' ? next() : next(forbidden('Chỉ quản trị viên (Admin) được quản lý tài khoản.'));
}
