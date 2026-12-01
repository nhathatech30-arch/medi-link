// Phiên đăng nhập và link đặt mật khẩu. Token ngẫu nhiên chỉ nằm ở cookie / email, DB lưu mã băm.
import { createHash, randomBytes } from 'node:crypto';
import { config } from '../../../core/config.js';
import { pool, withTransaction } from '../../../core/db.js';
import { badRequest, forbidden, HttpError } from '../../../core/errors.js';
import { sendMail } from '../../../core/mailer.js';
import * as accounts from '../../users/services/accounts.service.js';
import * as sessions from '../models/session.model.js';
import * as passwordTokens from '../models/passwordToken.model.js';
import { burnPasswordCheck, hashPassword, verifyPassword } from './password.js';

const newToken = () => randomBytes(32).toString('base64url');
export const hashToken = (token) => createHash('sha256').update(String(token)).digest('hex');

const invalidLogin = () => new HttpError(401, 'invalid_login', 'Email hoặc mật khẩu không đúng.');
const invalidLink = () =>
  badRequest('Link không hợp lệ, đã dùng hoặc đã hết hạn. Hãy yêu cầu gửi link mới.', { token: 'invalid' });

// ---------- Phiên ----------

async function createSession(db, userId) {
  const token = newToken();
  await sessions.insert(db, {
    tokenHash: hashToken(token),
    userId,
    expiresAt: new Date(Date.now() + config.sessionTtlMs),
  });
  return token;
}

// Trả về người dùng của phiên; tài khoản không còn 'active' thì coi như chưa đăng nhập.
export async function userForSession(token) {
  const userId = await sessions.findUserId(pool, hashToken(token));
  if (!userId) return null;
  const user = await accounts.findById(pool, userId);
  return user?.status === 'active' ? user : null;
}

export const endSession = (token) => sessions.remove(pool, hashToken(token));

// Đăng xuất mọi thiết bị và huỷ mọi link đang chờ (dùng khi khoá / cấp lại mật khẩu).
export async function revokeAllAccess(db, userId) {
  await sessions.removeForUser(db, userId);
  await passwordTokens.invalidateForUser(db, userId);
}

export async function login(email, password) {
  const user = await accounts.findByEmail(pool, email);
  if (!user?.password_hash) {
    await burnPasswordCheck(password);
    throw invalidLogin();
  }
  if (!(await verifyPassword(password, user.password_hash))) throw invalidLogin();

  return withTransaction(async (db) => {
    // Đọc lại có khoá dòng: tài khoản vừa bị khoá / đổi mật khẩu trong lúc kiểm tra thì không cấp phiên.
    const current = await accounts.findById(db, user.id, { lock: true });
    if (!current || current.password_hash !== user.password_hash) throw invalidLogin();
    if (current.status === 'locked') throw forbidden('Tài khoản đã bị khoá. Vui lòng liên hệ quản trị viên.');
    await accounts.touchLogin(db, current.id);
    return { user: current, token: await createSession(db, current.id) };
  });
}

export async function changePassword(user, sessionToken, currentPassword, newPassword) {
  if (!(await verifyPassword(currentPassword, user.password_hash))) {
    throw badRequest('Mật khẩu hiện tại không đúng.', { currentPassword: 'Mật khẩu hiện tại không đúng.' });
  }
  if (newPassword === currentPassword) {
    const message = 'Mật khẩu mới phải khác mật khẩu hiện tại.';
    throw badRequest(message, { newPassword: message });
  }
  const hash = await hashPassword(newPassword);
  await withTransaction(async (db) => {
    const current = await accounts.findById(db, user.id, { lock: true });
    if (current?.status !== 'active' || current.password_hash !== user.password_hash) {
      throw forbidden('Tài khoản vừa thay đổi, vui lòng đăng nhập lại.');
    }
    await accounts.setPassword(db, user.id, hash);
    await sessions.removeForUser(db, user.id, hashToken(sessionToken));
    await passwordTokens.invalidateForUser(db, user.id);
  });
}

// ---------- Link đặt mật khẩu ----------

// Tạo link mới; mọi link cũ của người này hết hiệu lực.
export async function issuePasswordToken(db, userId, purpose) {
  const token = newToken();
  const ttl = purpose === 'invite' ? config.inviteTtlMs : config.resetTtlMs;
  await passwordTokens.invalidateForUser(db, userId);
  await passwordTokens.insert(db, {
    userId,
    tokenHash: hashToken(token),
    purpose,
    expiresAt: new Date(Date.now() + ttl),
  });
  return token;
}

// Token đặt sau dấu # để không lọt vào nhật ký máy chủ web.
export const passwordLink = (token) => `${config.appUrl}/quan-tri/dat-mat-khau#token=${token}`;

// Gửi email chứa link. Trả về true / false để giao diện báo cho người quản trị.
export async function mailPasswordLink(user, token, purpose) {
  const invite = purpose === 'invite';
  const hours = Math.round((invite ? config.inviteTtlMs : config.resetTtlMs) / 3_600_000);
  const text = [
    `Xin chào ${user.full_name},`,
    '',
    invite
      ? 'Bạn được cấp tài khoản quản trị website MEDI-LINK. Mở link sau để đặt mật khẩu:'
      : 'Mở link sau để đặt mật khẩu mới cho tài khoản quản trị website MEDI-LINK:',
    passwordLink(token),
    '',
    `Email đăng nhập: ${user.email}`,
    `Link chỉ dùng được một lần và hết hạn sau ${hours} giờ.`,
    invite ? '' : 'Nếu bạn không yêu cầu, hãy báo cho quản trị viên.',
  ].join('\n');

  try {
    await sendMail({
      to: user.email,
      subject: invite ? 'MEDI-LINK – Đặt mật khẩu cho tài khoản mới' : 'MEDI-LINK – Đặt lại mật khẩu',
      text,
    });
    return true;
  } catch (err) {
    console.error('[auth] Không gửi được email đặt mật khẩu:', err.message);
    return false;
  }
}

// "Quên mật khẩu": không cho người gọi biết email có tồn tại hay không.
export async function requestPasswordReset(email) {
  const found = await accounts.findByEmail(pool, email);
  if (!found || found.status === 'locked') return;
  const result = await withTransaction(async (db) => {
    const user = await accounts.findById(db, found.id, { lock: true });
    if (!user || user.status === 'locked') return null;
    const purpose = user.status === 'invited' ? 'invite' : 'reset';
    return { user, purpose, token: await issuePasswordToken(db, user.id, purpose) };
  });
  if (result) await mailPasswordLink(result.user, result.token, result.purpose);
}

export async function inspectPasswordToken(token) {
  const row = await passwordTokens.findUsable(pool, hashToken(token));
  const user = row && (await accounts.findById(pool, row.user_id));
  if (!user || user.status === 'locked') throw invalidLink();
  return { user, purpose: row.purpose };
}

export async function setPasswordWithToken(token, password) {
  await inspectPasswordToken(token); // loại link sai trước khi tốn công băm
  const hash = await hashPassword(password);
  await withTransaction(async (db) => {
    const peek = await passwordTokens.findUsable(db, hashToken(token));
    if (!peek) throw invalidLink();
    // Khoá dòng người dùng trước, rồi tới token — cùng thứ tự với các thao tác quản trị.
    const user = await accounts.findById(db, peek.user_id, { lock: true });
    const row = await passwordTokens.findUsable(db, hashToken(token), { lock: true });
    if (!row || !user || user.status === 'locked') throw invalidLink();
    await accounts.setPassword(db, user.id, hash);
    await revokeAllAccess(db, user.id);
  });
}
