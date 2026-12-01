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
} from './helpers.js';

const TEMP = 'mat-khau-tam-2026';
let app;
let admin;

beforeEach(async () => {
  await resetDatabase();
  app = newApp();
  admin = await createAdmin(app);
  mail.outbox.length = 0;
  mail.fail = true; // máy chủ mail hỏng vẫn phải làm được
});
after(close);

const create = (extra) =>
  admin.post('/api/admin/users').send({ email: 'moi@example.com', fullName: 'Người Mới', role: 'editor', ...extra });
const setFor = (client, id, password) => client.post(`/api/admin/users/${id}/password`).send({ password });
const tryLogin = (email, password) => browser(app).post('/api/auth/login').send({ email, password });
const count = async (from) => (await pool.query(`SELECT count(*)::int AS n FROM ${from}`)).rows[0].n;

describe('Admin đặt mật khẩu không cần email', () => {
  it('cấp tài khoản kèm mật khẩu thì đăng nhập được, không gửi thư', async () => {
    const res = await create({ password: TEMP });
    assert.equal(res.status, 201);
    assert.equal(res.body.emailSent, null);
    assert.equal(res.body.user.status, 'active');
    assert.equal(JSON.stringify(res.body).includes('scrypt'), false);
    const signedIn = await login(app, 'moi@example.com', TEMP);
    assert.equal((await signedIn.get('/api/admin/pages/home')).status, 200); // dùng được ngay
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
    const res = await setFor(admin, editor.user.id, TEMP);
    assert.equal(res.status, 200);
    assert.equal((await editor.get('/api/auth/me')).status, 401);
    assert.equal((await browser(app).post('/api/auth/password/check').send({ token })).status, 400);
    assert.equal((await tryLogin('sua@example.com', 'mat-khau-thu-2026')).status, 401);
    assert.equal((await tryLogin('sua@example.com', TEMP)).status, 200);
  });

  it('tài khoản đang chờ mời được kích hoạt khi đặt mật khẩu', async () => {
    const res = await create({});
    assert.equal(res.body.emailSent, false);
    const done = await setFor(admin, res.body.user.id, TEMP);
    assert.equal(done.body.user.status, 'active');
    assert.equal((await tryLogin('moi@example.com', TEMP)).status, 200);
  });

  it('không tự đặt cho mình, không đặt cho tài khoản đang khoá, người sửa nội dung không được đặt', async () => {
    assert.equal((await setFor(admin, admin.user.id, TEMP)).status, 400);
    const other = await create({ password: TEMP });
    const editor = await login(app, 'moi@example.com', TEMP);
    const denied = await setFor(editor, admin.user.id, TEMP);
    assert.equal(denied.status, 403);
    await admin.post(`/api/admin/users/${other.body.user.id}/lock`);
    assert.equal((await setFor(admin, other.body.user.id, TEMP)).status, 400);
  });
});
