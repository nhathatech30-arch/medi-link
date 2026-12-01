import { after, beforeEach, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  browser,
  close,
  createAdmin,
  createUser,
  drain,
  lastToken,
  login,
  mail,
  newApp,
  pool,
  resetDatabase,
} from './helpers.js'; // phải đứng trước mọi file trong src/

const { ensureDefaultAdmin } = await import('../src/modules/users/services/users.service.js');
const { hashPassword } = await import('../src/modules/auth/services/password.js');
const { DEFAULT_ADMIN } = await import('../src/modules/users/services/defaultAdmin.js');

const FIRST = 'mat-khau-ban-dau-2026';
const OTHER = 'mat-khau-khac-2026';
let app;

beforeEach(async () => {
  await resetDatabase();
  app = newApp();
});
after(close);

const defaultAccount = async () => ({
  email: 'mac.dinh@example.com',
  fullName: 'Mặc Định',
  passwordHash: await hashPassword(FIRST),
});
const tryLogin = (email, password) => browser(app).post('/api/auth/login').send({ email, password });
const count = async (from) => (await pool.query(`SELECT count(*)::int AS n FROM ${from}`)).rows[0].n;

describe('tài khoản Admin mặc định', () => {
  it('tạo Admin đăng nhập được ngay, không gửi email', async () => {
    const account = await defaultAccount();
    const created = await ensureDefaultAdmin(account);
    assert.equal(created.role, 'admin');
    assert.equal(created.status, 'active');
    assert.equal((await tryLogin(account.email, FIRST)).status, 200);
    assert.equal(mail.outbox.length, 0);
  });

  it('chạy lại không đặt lại mật khẩu đã đổi, không mở khoá', async () => {
    const account = await defaultAccount();
    await ensureDefaultAdmin(account);
    const me = await login(app, account.email, FIRST);
    const changed = await me.post('/api/auth/password/change').send({ currentPassword: FIRST, newPassword: OTHER });
    assert.equal(changed.status, 200);
    await pool.query("UPDATE users SET status = 'locked'");
    assert.equal(await ensureDefaultAdmin(account), null);
    assert.deepEqual((await pool.query('SELECT status FROM users')).rows, [{ status: 'locked' }]);
    await pool.query("UPDATE users SET status = 'active'");
    assert.equal((await tryLogin(account.email, FIRST)).status, 401);
    assert.equal((await tryLogin(account.email, OTHER)).status, 200);
  });

  it('khai báo trong mã hợp lệ: email chữ thường, chỉ có mã băm', () => {
    assert.equal(DEFAULT_ADMIN.email, DEFAULT_ADMIN.email.toLowerCase());
    assert.match(DEFAULT_ADMIN.passwordHash, /^scrypt\$32768\$8\$1\$[A-Za-z0-9+/=]+\$[A-Za-z0-9+/=]{88}$/);
    assert.deepEqual(Object.keys(DEFAULT_ADMIN).sort(), ['email', 'fullName', 'passwordHash']);
  });
});

describe('Admin đặt mật khẩu không cần email', () => {
  let admin;
  beforeEach(async () => {
    admin = await createAdmin(app);
    mail.outbox.length = 0;
    mail.fail = true; // máy chủ mail hỏng vẫn phải làm được
  });

  const create = (extra) =>
    admin.post('/api/admin/users').send({ email: 'moi@example.com', fullName: 'Người Mới', role: 'editor', ...extra });
  const setFor = (client, id, password) => client.post(`/api/admin/users/${id}/password`).send({ password });

  it('cấp tài khoản kèm mật khẩu thì đăng nhập được ngay', async () => {
    const res = await create({ password: FIRST });
    assert.equal(res.status, 201);
    assert.equal(res.body.emailSent, null);
    assert.equal(res.body.user.status, 'active');
    assert.equal(JSON.stringify(res.body).includes('scrypt'), false);
    assert.equal((await tryLogin('moi@example.com', FIRST)).status, 200);
    assert.equal(mail.outbox.length, 0);
    assert.equal(await count(`password_tokens WHERE used_at IS NULL AND user_id = ${res.body.user.id}`), 0);
  });

  it('mật khẩu ngắn bị từ chối, không tạo tài khoản', async () => {
    const res = await create({ password: 'ngan' });
    assert.equal(res.status, 400);
    assert.ok(res.body.error.fields.password);
    assert.equal(await count('users'), 1);
  });

  it('đặt mật khẩu: đăng xuất thiết bị cũ, huỷ link cũ, mật khẩu cũ hết hiệu lực', async () => {
    mail.fail = false;
    const editor = await createUser(app, admin, 'sua@example.com');
    await browser(app).post('/api/auth/forgot').send({ email: 'sua@example.com' });
    await drain();
    const token = lastToken('sua@example.com');
    assert.equal((await browser(app).post('/api/auth/password/check').send({ token })).status, 200);
    assert.equal((await setFor(admin, editor.user.id, OTHER)).status, 200);
    assert.equal((await editor.get('/api/auth/me')).status, 401);
    assert.equal((await browser(app).post('/api/auth/password/check').send({ token })).status, 400);
    assert.equal((await tryLogin('sua@example.com', 'mat-khau-thu-2026')).status, 401);
    assert.equal((await tryLogin('sua@example.com', OTHER)).status, 200);
  });

  it('tài khoản đang chờ mời được kích hoạt khi đặt mật khẩu', async () => {
    const res = await create({});
    assert.equal(res.body.emailSent, false);
    const done = await setFor(admin, res.body.user.id, FIRST);
    assert.equal(done.body.user.status, 'active');
    assert.equal((await tryLogin('moi@example.com', FIRST)).status, 200);
  });

  it('không tự đặt cho mình, không đặt cho tài khoản đang khoá, người sửa nội dung không được đặt', async () => {
    assert.equal((await setFor(admin, admin.user.id, OTHER)).status, 400);
    const other = await create({ password: FIRST });
    const editor = await login(app, 'moi@example.com', FIRST);
    assert.equal((await setFor(editor, admin.user.id, OTHER)).status, 403);
    await admin.post(`/api/admin/users/${other.body.user.id}/lock`);
    assert.equal((await setFor(admin, other.body.user.id, OTHER)).status, 400);
  });
});
