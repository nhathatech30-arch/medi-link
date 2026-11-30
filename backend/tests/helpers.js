// Chuẩn bị môi trường test. CHỈ chạy trên database có tên kết thúc bằng _test (bị xoá sạch mỗi lần chạy).
import { databaseName, databaseUrl, uploadDir } from './env.js'; // phải đứng đầu
import { readFile, rm } from 'node:fs/promises';
import pg from 'pg';
import request from 'supertest';

export const ORIGIN = 'http://localhost:5173';
export const PASSWORD = 'mat-khau-thu-2026';

// Chỉ xoá khi chính kết nối đang dùng trỏ vào database _test — kiểm và xoá trong cùng một lệnh.
export const DROP_TEST_SCHEMA = `
  DO $$
  BEGIN
    IF right(current_database(), 5) <> '_test' THEN
      RAISE EXCEPTION 'Từ chối xoá database "%": không phải database test', current_database();
    END IF;
    DROP SCHEMA public CASCADE;
    CREATE SCHEMA public;
  END $$`;

async function ensureDatabase() {
  const admin = new URL(databaseUrl);
  admin.pathname = '/postgres';
  const client = new pg.Client({ connectionString: admin.href });
  await client.connect();
  try {
    const { rowCount } = await client.query('SELECT 1 FROM pg_database WHERE datname = $1', [databaseName]);
    if (!rowCount) await client.query(`CREATE DATABASE "${databaseName}"`);
  } finally {
    await client.end();
  }
}

await ensureDatabase();

export const { config } = await import('../src/core/config.js');
// Cấu hình đã nạp từ trước khi đặt biến môi trường thì dừng ngay, không chạm vào database.
if (config.databaseUrl !== databaseUrl || config.uploadDir !== uploadDir) {
  throw new Error('Cấu hình đang trỏ ra ngoài môi trường test. File test không được nạp src/ trước helpers.js.');
}
export const { pool } = await import('../src/core/db.js');
export const { drain } = await import('../src/core/background.js');
const { setTransport } = await import('../src/core/mailer.js');
const { migrate } = await import('../src/core/migrate.js');
const { createApp } = await import('../src/app.js');
const { runSeed } = await import('../src/scripts/seedData.js');
const { ensureAdmin } = await import('../src/modules/users/services/users.service.js');

// Hộp thư giả. mail.fail = true để giả lập máy chủ email hỏng.
export const mail = { outbox: [], fail: false };
setTransport({
  async sendMail(message) {
    if (mail.fail) throw new Error('SMTP không phản hồi (giả lập)');
    mail.outbox.push(message);
    return {};
  },
});

export const lastToken = (to) => {
  const message = mail.outbox.findLast((m) => m.to === to);
  return message?.text.match(/#token=([A-Za-z0-9_-]+)/)?.[1];
};

export const readSeed = async (name) =>
  JSON.parse(await readFile(new URL(`../seeds/${name}.json`, import.meta.url), 'utf8'));

export const seed = () => runSeed({ readSeed });

export async function resetDatabase() {
  await drain();
  await pool.query(DROP_TEST_SCHEMA);
  await migrate();
  mail.outbox.length = 0;
  mail.fail = false;
}

export async function close() {
  await drain();
  await pool.end();
  await rm(uploadDir, { recursive: true, force: true });
}

export const newApp = () => createApp();

// Trình duyệt giả: nhớ cookie và luôn gửi Origin của website.
export function browser(app) {
  const agent = request.agent(app);
  const call = (method) => (url) => agent[method](url).set('Origin', ORIGIN);
  return {
    get: call('get'),
    post: call('post'),
    put: call('put'),
    patch: call('patch'),
    delete: call('delete'),
  };
}

export async function setPassword(app, email, password = PASSWORD) {
  const res = await browser(app).post('/api/auth/password/set').send({ token: lastToken(email), password });
  if (res.status !== 200) throw new Error(`Đặt mật khẩu lỗi: ${JSON.stringify(res.body)}`);
}

export async function login(app, email, password = PASSWORD) {
  const client = browser(app);
  const res = await client.post('/api/auth/login').send({ email, password });
  if (res.status !== 200) throw new Error(`Đăng nhập lỗi: ${JSON.stringify(res.body)}`);
  client.user = res.body.user;
  return client;
}

export async function createAdmin(app, email = 'admin@example.com') {
  await ensureAdmin({ email, fullName: 'Quản Trị' });
  await setPassword(app, email);
  return login(app, email);
}

export async function createUser(app, admin, email, role = 'editor') {
  const res = await admin.post('/api/admin/users').send({ email, fullName: 'Người Dùng', role });
  if (res.status !== 201) throw new Error(`Tạo tài khoản lỗi: ${JSON.stringify(res.body)}`);
  await setPassword(app, email);
  return login(app, email);
}
