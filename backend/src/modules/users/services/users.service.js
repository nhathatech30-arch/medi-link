// Quản lý tài khoản (chỉ Admin gọi). Email được gửi sau khi giao dịch đã lưu xong.
import { pool, withTransaction } from '../../../core/db.js';
import { badRequest, conflict, forbidden, notFound } from '../../../core/errors.js';
import * as auth from '../../auth/services/auth.service.js';
import { hashPassword } from '../../auth/services/password.js';
import * as users from '../models/user.model.js';

export const listUsers = () => users.list(pool);

// Mọi thao tác quản trị chạy lần lượt (khoá chung) và kiểm lại quyền của người thao tác,
// để hai Admin khoá nhau cùng lúc không làm hệ thống mất hết Admin.
function asAdmin(actorId, work) {
  return withTransaction(async (db) => {
    await db.query("SELECT pg_advisory_xact_lock(hashtext('medilink:users'))");
    const actor = await users.findById(db, actorId);
    if (actor?.role !== 'admin' || actor.status !== 'active') throw forbidden();
    return work(db);
  });
}

async function target(db, id) {
  const user = await users.findById(db, id, { lock: true });
  if (!user) throw notFound('Không tìm thấy tài khoản.');
  return user;
}

async function assertNotLastAdmin(db, user) {
  if (user.role === 'admin' && (await users.countOtherUsableAdmins(db, user.id)) === 0) {
    throw conflict('Đây là Admin cuối cùng, không thể khoá hoặc đổi vai trò.', 'last_admin');
  }
}

// Có `password`: Admin đặt mật khẩu luôn, không gửi email. Không có: gửi link đặt mật khẩu.
export async function createUser(actorId, { email, fullName, role, password }) {
  const passwordHash = password ? await hashPassword(password) : null;
  const { user, token } = await asAdmin(actorId, async (db) => {
    const created = await users.insert(db, { email, fullName, role });
    if (!created) throw badRequest('Email này đã có tài khoản.', { email: 'Email này đã có tài khoản.' });
    if (passwordHash) return { user: await users.setPasswordHash(db, created.id, passwordHash) };
    return { user: created, token: await auth.issuePasswordToken(db, created.id, 'invite') };
  });
  if (passwordHash) return { user, emailSent: null };
  return { user, emailSent: await auth.mailPasswordLink(user, token, 'invite') };
}

// Admin đặt mật khẩu cho người khác (dùng khi không gửi được email). Đăng xuất mọi thiết bị của họ.
export async function setUserPassword(actorId, id, password) {
  const passwordHash = await hashPassword(password);
  return asAdmin(actorId, async (db) => {
    if (id === actorId) throw badRequest('Hãy đổi mật khẩu của bạn ở "Tài khoản của tôi".');
    const user = await target(db, id);
    if (user.status === 'locked') throw badRequest('Hãy mở khoá tài khoản trước.');
    await auth.revokeAllAccess(db, id);
    return users.setPasswordHash(db, id, passwordHash);
  });
}

export function updateUser(actorId, id, changes) {
  return asAdmin(actorId, async (db) => {
    const user = await target(db, id);
    const next = { fullName: changes.fullName ?? user.full_name, role: changes.role ?? user.role };
    if (next.role !== user.role) {
      if (id === actorId) throw badRequest('Bạn không thể tự đổi vai trò của mình.');
      await assertNotLastAdmin(db, user);
    }
    return users.updateProfile(db, id, next);
  });
}

export function lockUser(actorId, id) {
  return asAdmin(actorId, async (db) => {
    if (id === actorId) throw badRequest('Bạn không thể tự khoá tài khoản của mình.');
    const user = await target(db, id);
    await assertNotLastAdmin(db, user);
    await auth.revokeAllAccess(db, id); // đăng xuất ngay mọi thiết bị
    return users.updateStatus(db, id, 'locked');
  });
}

export function unlockUser(actorId, id) {
  return asAdmin(actorId, async (db) => {
    const user = await target(db, id);
    if (user.status !== 'locked') throw badRequest('Tài khoản này không bị khoá.');
    return users.updateStatus(db, id, user.password_hash ? 'active' : 'invited');
  });
}

// Cấp lại mật khẩu: mật khẩu cũ hết hiệu lực ngay, gửi link mới (hạn 1 giờ).
export async function resetPassword(actorId, id) {
  const result = await asAdmin(actorId, async (db) => {
    if (id === actorId) throw badRequest('Hãy dùng "Đổi mật khẩu" cho tài khoản của chính bạn.');
    const user = await target(db, id);
    if (user.status === 'locked') throw badRequest('Hãy mở khoá tài khoản trước.');
    if (!user.password_hash) throw badRequest('Tài khoản chưa có mật khẩu, hãy dùng "Gửi lại link".');
    await auth.revokeAllAccess(db, id);
    const updated = await users.setPasswordHash(db, id, null);
    return { user: updated, token: await auth.issuePasswordToken(db, id, 'reset') };
  });
  return { user: result.user, emailSent: await auth.mailPasswordLink(result.user, result.token, 'reset') };
}

export async function resendLink(actorId, id) {
  const result = await asAdmin(actorId, async (db) => {
    const user = await target(db, id);
    if (user.status === 'locked') throw badRequest('Hãy mở khoá tài khoản trước.');
    if (user.password_hash) throw badRequest('Tài khoản đã có mật khẩu, hãy dùng "Cấp lại mật khẩu".');
    const purpose = user.status === 'invited' ? 'invite' : 'reset';
    return { user, purpose, token: await auth.issuePasswordToken(db, id, purpose) };
  });
  return { user: result.user, emailSent: await auth.mailPasswordLink(result.user, result.token, result.purpose) };
}

// Chạy lúc khởi động: tạo tài khoản Admin mặc định nếu email chưa có. Đã có thì giữ nguyên.
// Trả về tài khoản vừa tạo, hoặc null.
export function ensureDefaultAdmin({ email, fullName, passwordHash }) {
  return withTransaction(async (db) => {
    await db.query("SELECT pg_advisory_xact_lock(hashtext('medilink:users'))");
    const created = await users.insert(db, { email, fullName, role: 'admin' });
    return created ? users.setPasswordHash(db, created.id, passwordHash) : null;
  });
}

// Dùng cho `npm run create-admin`: tạo Admin mới, hoặc khôi phục một tài khoản thành Admin.
export async function ensureAdmin({ email, fullName }) {
  const result = await withTransaction(async (db) => {
    await db.query("SELECT pg_advisory_xact_lock(hashtext('medilink:users'))");
    let user = (await users.insert(db, { email, fullName, role: 'admin' })) ?? (await users.findByEmail(db, email));
    user = await users.updateProfile(db, user.id, { fullName: fullName || user.full_name, role: 'admin' });
    if (user.status === 'locked') {
      user = await users.updateStatus(db, user.id, user.password_hash ? 'active' : 'invited');
    }
    const purpose = user.status === 'invited' ? 'invite' : 'reset';
    return { user, purpose, token: await auth.issuePasswordToken(db, user.id, purpose) };
  });
  return {
    user: result.user,
    link: auth.passwordLink(result.token),
    emailSent: await auth.mailPasswordLink(result.user, result.token, result.purpose),
  };
}
