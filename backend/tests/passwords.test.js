import { after, beforeEach, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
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
const OWN = 'mat-khau-rieng-2026';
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
const change = (client, currentPassword, newPassword) =>
  client.post('/api/auth/password/change').send({ currentPassword, newPassword });
const tryLogin = (email, password) => browser(app).post('/api/auth/login').send({ email, password });
const count = async (from) => (await pool.query(`SELECT count(*)::int AS n FROM ${from}`)).rows[0].n;

describe('Admin đặt mật khẩu không cần email', () => {
  it('cấp tài khoản kèm mật khẩu thì đăng nhập được, không gửi thư', async () => {
    const res = await create({ password: TEMP });
    assert.equal(res.status, 201);
    assert.equal(res.body.emailSent, null);
    assert.equal(res.body.user.status, 'active');
    assert.equal(res.body.user.mustChangePassword, true);
    assert.equal(JSON.stringify(res.body).includes('scrypt'), false);
    assert.equal((await tryLogin('moi@example.com', TEMP)).body.user.mustChangePassword, true);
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
    assert.equal(res.body.user.mustChangePassword, true);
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
    assert.equal((await change(editor, TEMP, OWN)).status, 200);
    const denied = await setFor(editor, admin.user.id, TEMP);
    assert.equal(denied.status, 403);
    assert.equal(denied.body.error.code, 'forbidden');
    await admin.post(`/api/admin/users/${other.body.user.id}/lock`);
    assert.equal((await setFor(admin, other.body.user.id, TEMP)).status, 400);
  });
});

describe('bắt đổi mật khẩu tạm', () => {
  const ADMIN_PATHS = ['users', 'pages/home', 'media', 'events', 'partners', 'contacts'];

  it('chưa đổi thì mọi API quản trị bị chặn, đổi xong thì dùng được', async () => {
    await create({ password: TEMP, role: 'admin' });
    const user = await login(app, 'moi@example.com', TEMP);
    for (const path of ADMIN_PATHS) {
      const res = await user.get(`/api/admin/${path}`);
      assert.equal(res.status, 403, path);
      assert.equal(res.body.error.code, 'password_change_required', path);
    }
    const write = await user.post('/api/admin/users').send({ email: 'x@example.com', fullName: 'X', role: 'admin' });
    assert.equal(write.status, 403);
    assert.equal((await user.get('/api/auth/me')).body.user.mustChangePassword, true);

    assert.equal((await change(user, TEMP, OWN)).status, 200);
    assert.equal((await user.get('/api/auth/me')).body.user.mustChangePassword, false);
    assert.equal((await user.get('/api/admin/users')).status, 200);
  });

  it('không được "đổi" sang chính mật khẩu tạm', async () => {
    await create({ password: TEMP });
    const user = await login(app, 'moi@example.com', TEMP);
    const res = await change(user, TEMP, TEMP);
    assert.equal(res.status, 400);
    assert.ok(res.body.error.fields.newPassword);
    assert.equal((await user.get('/api/auth/me')).body.user.mustChangePassword, true);
  });

  it('tự đặt mật khẩu qua link thì không phải đổi nữa', async () => {
    const made = await create({ password: TEMP });
    mail.fail = false;
    await browser(app).post('/api/auth/forgot').send({ email: 'moi@example.com' });
    await drain();
    const res = await browser(app)
      .post('/api/auth/password/set')
      .send({ token: lastToken('moi@example.com'), password: OWN });
    assert.equal(res.status, 200);
    assert.equal((await tryLogin('moi@example.com', OWN)).body.user.mustChangePassword, false);
    assert.ok(made.body.user.mustChangePassword);
  });

  it('migration chỉ đánh dấu tài khoản còn dùng mật khẩu mặc định trước đây', async () => {
    const sql = await readFile(new URL('../migrations/009_must_change_password.sql', import.meta.url), 'utf8');
    const update = sql.slice(sql.indexOf('UPDATE users'));
    const oldHash = update.match(/'(scrypt\$[^']+)'/)[1];
    const made = await create({ password: TEMP });
    await pool.query('UPDATE users SET must_change_password = false');
    await pool.query('UPDATE users SET password_hash = $1 WHERE id = $2', [oldHash, made.body.user.id]);
    await pool.query(update);
    const { rows } = await pool.query('SELECT email, must_change_password AS must FROM users ORDER BY id');
    assert.deepEqual(rows.map((r) => r.must), [false, true]);
  });
});
