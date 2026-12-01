import { after, before, beforeEach, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import {
  PASSWORD,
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
  setPassword,
} from './helpers.js';

let app;
let admin;

before(resetDatabase);
beforeEach(async () => {
  await resetDatabase();
  app = newApp();
  admin = await createAdmin(app);
});
after(close);

describe('đăng nhập và quyền', () => {
  it('cookie phiên là httpOnly + SameSite=Strict, không lộ mã băm', async () => {
    const res = await browser(app).post('/api/auth/login').send({ email: 'ADMIN@example.com', password: PASSWORD });
    assert.equal(res.status, 200);
    const cookie = res.headers['set-cookie'][0];
    assert.match(cookie, /HttpOnly/);
    assert.match(cookie, /SameSite=Strict/);
    assert.equal(JSON.stringify(res.body).includes('scrypt'), false);
    const { rows } = await pool.query('SELECT token_hash FROM sessions');
    assert.ok(rows.every((r) => !cookie.includes(r.token_hash)), 'DB không lưu token gốc');
  });

  it('sai mật khẩu và email không tồn tại trả cùng một lỗi', async () => {
    const a = await browser(app).post('/api/auth/login').send({ email: 'admin@example.com', password: 'sai-sai-sai' });
    const b = await browser(app).post('/api/auth/login').send({ email: 'khong@example.com', password: 'sai-sai-sai' });
    assert.equal(a.status, 401);
    assert.deepEqual(a.body, b.body);
  });

  it('giới hạn số lần thử đăng nhập sai', async () => {
    const client = browser(app);
    const send = () => client.post('/api/auth/login').send({ email: 'admin@example.com', password: 'sai-sai-sai' });
    for (let i = 0; i < 5; i += 1) assert.equal((await send()).status, 401);
    assert.equal((await send()).status, 429);
  });

  it('từ chối yêu cầu thiếu hoặc sai Origin', async () => {
    const body = { email: 'admin@example.com', password: PASSWORD };
    assert.equal((await request(app).post('/api/auth/login').send(body)).status, 403);
    const evil = await request(app).post('/api/auth/login').set('Origin', 'https://evil.example').send(body);
    assert.equal(evil.status, 403);
  });

  it('chưa đăng nhập bị chặn; người sửa không quản lý được tài khoản', async () => {
    assert.equal((await browser(app).get('/api/admin/users')).status, 401);
    assert.equal((await browser(app).get('/api/admin/pages/home')).status, 401);
    const editor = await createUser(app, admin, 'editor@example.com');
    assert.equal((await editor.get('/api/admin/users')).status, 403);
    const create = await editor
      .post('/api/admin/users')
      .send({ email: 'x@example.com', fullName: 'X', role: 'admin' });
    assert.equal(create.status, 403);
    assert.equal((await editor.get('/api/admin/pages/home')).status, 200);
  });

  it('đăng xuất làm phiên hết hiệu lực', async () => {
    assert.equal((await admin.post('/api/auth/logout')).status, 200);
    assert.equal((await admin.get('/api/auth/me')).status, 401);
  });

  it('phiên hết hạn không dùng được', async () => {
    await pool.query("UPDATE sessions SET expires_at = now() - interval '1 second'");
    assert.equal((await admin.get('/api/auth/me')).status, 401);
  });
});

describe('cấp tài khoản và link đặt mật khẩu', () => {
  const invite = () =>
    admin.post('/api/admin/users').send({ email: 'moi@example.com', fullName: 'Người Mới', role: 'editor' });

  it('gửi link hạn 48 giờ, đặt mật khẩu rồi đăng nhập được', async () => {
    const res = await invite();
    assert.equal(res.status, 201);
    assert.equal(res.body.emailSent, true);
    assert.equal(res.body.user.status, 'invited');
    const { rows } = await pool.query(
      'SELECT extract(epoch FROM expires_at - created_at) / 3600 AS h FROM password_tokens WHERE used_at IS NULL',
    );
    assert.ok(Math.abs(Number(rows.at(-1).h) - 48) < 0.01);
    const check = await browser(app).post('/api/auth/password/check').send({ token: lastToken('moi@example.com') });
    assert.equal(check.body.email, 'moi@example.com');
    await setPassword(app, 'moi@example.com');
    const user = await login(app, 'moi@example.com');
    assert.equal(user.user.status, 'active');
  });

  it('email trùng bị từ chối', async () => {
    await invite();
    const res = await invite();
    assert.equal(res.status, 400);
    assert.ok(res.body.error.fields.email);
  });

  it('link chỉ dùng được một lần, kể cả khi bấm đồng thời', async () => {
    await invite();
    const token = lastToken('moi@example.com');
    const use = () => browser(app).post('/api/auth/password/set').send({ token, password: PASSWORD });
    const results = await Promise.all([use(), use()]);
    assert.deepEqual(results.map((r) => r.status).sort(), [200, 400]);
    assert.equal((await use()).status, 400);
  });

  it('link hết hạn không dùng được', async () => {
    await invite();
    await pool.query("UPDATE password_tokens SET expires_at = now() - interval '1 second'");
    const res = await browser(app)
      .post('/api/auth/password/set')
      .send({ token: lastToken('moi@example.com'), password: PASSWORD });
    assert.equal(res.status, 400);
  });

  it('gửi lại link làm link cũ hết hiệu lực', async () => {
    const { body } = await invite();
    const old = lastToken('moi@example.com');
    assert.equal((await admin.post(`/api/admin/users/${body.user.id}/resend-link`)).status, 200);
    assert.notEqual(lastToken('moi@example.com'), old);
    const res = await browser(app).post('/api/auth/password/set').send({ token: old, password: PASSWORD });
    assert.equal(res.status, 400);
    await setPassword(app, 'moi@example.com');
  });

  it('mật khẩu ngắn bị từ chối', async () => {
    await invite();
    const res = await browser(app)
      .post('/api/auth/password/set')
      .send({ token: lastToken('moi@example.com'), password: 'ngan' });
    assert.equal(res.status, 400);
    assert.ok(res.body.error.fields.password);
  });

  it('email lỗi thì tài khoản vẫn được tạo và báo cho Admin', async () => {
    mail.fail = true;
    const res = await invite();
    assert.equal(res.status, 201);
    assert.equal(res.body.emailSent, false);
    mail.fail = false;
    const again = await admin.post(`/api/admin/users/${res.body.user.id}/resend-link`);
    assert.equal(again.body.emailSent, true);
  });
});

describe('khoá, cấp lại, quên và đổi mật khẩu', () => {
  let editor;
  beforeEach(async () => {
    editor = await createUser(app, admin, 'editor@example.com');
    mail.outbox.length = 0;
  });

  it('khoá là mất phiên ngay trên mọi thiết bị; mở khoá thì đăng nhập lại được', async () => {
    const second = await login(app, 'editor@example.com');
    assert.equal((await admin.post(`/api/admin/users/${editor.user.id}/lock`)).status, 200);
    assert.equal((await editor.get('/api/auth/me')).status, 401);
    assert.equal((await second.get('/api/admin/pages/home')).status, 401);
    const locked = await browser(app).post('/api/auth/login').send({ email: 'editor@example.com', password: PASSWORD });
    assert.equal(locked.status, 403);
    assert.equal((await admin.post(`/api/admin/users/${editor.user.id}/unlock`)).body.user.status, 'active');
    await login(app, 'editor@example.com');
  });

  it('tài khoản bị khoá không nhận được link quên mật khẩu', async () => {
    await admin.post(`/api/admin/users/${editor.user.id}/lock`);
    await browser(app).post('/api/auth/forgot').send({ email: 'editor@example.com' });
    await drain();
    assert.equal(mail.outbox.length, 0);
  });

  it('không tự khoá, không tự đổi vai trò, không cấp lại mật khẩu cho chính mình', async () => {
    const me = admin.user.id;
    assert.equal((await admin.post(`/api/admin/users/${me}/lock`)).status, 400);
    assert.equal((await admin.patch(`/api/admin/users/${me}`).send({ role: 'editor' })).status, 400);
    assert.equal((await admin.post(`/api/admin/users/${me}/reset-password`)).status, 400);
  });

  it('hai Admin khoá nhau cùng lúc: luôn còn lại một Admin', async () => {
    const other = await createUser(app, admin, 'admin2@example.com', 'admin');
    const results = await Promise.all([
      admin.post(`/api/admin/users/${other.user.id}/lock`),
      other.post(`/api/admin/users/${admin.user.id}/lock`),
    ]);
    assert.equal(results.filter((r) => r.status === 200).length, 1);
    const { rows } = await pool.query("SELECT count(*)::int AS n FROM users WHERE role='admin' AND status='active'");
    assert.equal(rows[0].n, 1);
  });

  it('cấp lại mật khẩu: mật khẩu cũ hết hiệu lực, link mới hạn 1 giờ', async () => {
    const res = await admin.post(`/api/admin/users/${editor.user.id}/reset-password`);
    assert.equal(res.status, 200);
    assert.equal(res.body.user.hasPassword, false);
    assert.equal((await editor.get('/api/auth/me')).status, 401);
    const old = await browser(app).post('/api/auth/login').send({ email: 'editor@example.com', password: PASSWORD });
    assert.equal(old.status, 401);
    const { rows } = await pool.query(
      'SELECT extract(epoch FROM expires_at - created_at) / 3600 AS h FROM password_tokens WHERE used_at IS NULL',
    );
    assert.ok(Math.abs(Number(rows[0].h) - 1) < 0.01);
    await setPassword(app, 'editor@example.com', 'mat-khau-moi-2026');
    await login(app, 'editor@example.com', 'mat-khau-moi-2026');
  });

  it('quên mật khẩu trả cùng một câu, chỉ gửi thư cho email có tài khoản', async () => {
    const client = browser(app);
    const known = await client.post('/api/auth/forgot').send({ email: 'editor@example.com' });
    const unknown = await client.post('/api/auth/forgot').send({ email: 'la@example.com' });
    await drain();
    assert.deepEqual(known.body, unknown.body);
    assert.deepEqual(
      mail.outbox.map((m) => m.to),
      ['editor@example.com'],
    );
    // Mật khẩu cũ vẫn dùng được cho tới khi đặt mật khẩu mới.
    await login(app, 'editor@example.com');
  });

  it('đổi mật khẩu: giữ phiên hiện tại, đăng xuất thiết bị khác', async () => {
    const second = await login(app, 'editor@example.com');
    const wrong = await editor
      .post('/api/auth/password/change')
      .send({ currentPassword: 'sai-roi-nhe', newPassword: 'mat-khau-moi-2026' });
    assert.equal(wrong.status, 400);
    const res = await editor
      .post('/api/auth/password/change')
      .send({ currentPassword: PASSWORD, newPassword: 'mat-khau-moi-2026' });
    assert.equal(res.status, 200);
    assert.equal((await editor.get('/api/auth/me')).status, 200);
    assert.equal((await second.get('/api/auth/me')).status, 401);
  });
});
