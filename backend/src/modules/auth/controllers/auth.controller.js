import { z } from 'zod';
import { runInBackground } from '../../../core/background.js';
import { email, parse } from '../../../core/validate.js';
import { toUser } from '../../users/views/user.view.js';
import { clearSessionCookie, readCookie, SESSION_COOKIE, setSessionCookie } from '../middleware.js';
import * as auth from '../services/auth.service.js';
import { passwordSchema } from '../services/password.js';
import { forgotMessage, tokenInfo } from '../views/auth.view.js';

// Mật khẩu giữ nguyên, không cắt khoảng trắng.
const rawPassword = z.string({ error: 'Vui lòng nhập mật khẩu.' }).min(1, 'Vui lòng nhập mật khẩu.').max(200);
const tokenSchema = z.string({ error: 'Thiếu mã đặt mật khẩu.' }).min(10, 'Link không hợp lệ.').max(200);

export async function login(req, res) {
  const body = parse(z.object({ email, password: rawPassword }), req.body);
  const { user, token } = await auth.login(body.email, body.password);
  setSessionCookie(res, token);
  res.json({ user: toUser(user) });
}

export async function logout(req, res) {
  const token = readCookie(req, SESSION_COOKIE);
  if (token) await auth.endSession(token);
  clearSessionCookie(res);
  res.json({ ok: true });
}

export function me(req, res) {
  res.json({ user: toUser(req.user) });
}

export function forgot(req, res) {
  const body = parse(z.object({ email }), req.body);
  // Trả lời ngay, xử lý sau: câu trả lời và thời gian như nhau dù email có tồn tại hay không.
  runInBackground('quên mật khẩu', () => auth.requestPasswordReset(body.email));
  res.json(forgotMessage);
}

export async function checkToken(req, res) {
  const { token } = parse(z.object({ token: tokenSchema }), req.body);
  res.json(tokenInfo(await auth.inspectPasswordToken(token)));
}

export async function setPassword(req, res) {
  const body = parse(z.object({ token: tokenSchema, password: passwordSchema }), req.body);
  await auth.setPasswordWithToken(body.token, body.password);
  clearSessionCookie(res);
  res.json({ ok: true });
}

export async function changePassword(req, res) {
  const body = parse(z.object({ currentPassword: rawPassword, newPassword: passwordSchema }), req.body);
  await auth.changePassword(req.user, req.sessionToken, body.currentPassword, body.newPassword);
  res.json({ ok: true });
}
