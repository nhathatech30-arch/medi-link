// Đặt biến môi trường cho test. PHẢI chạy trước khi bất kỳ file nào trong src/ được nạp, nếu không cấu hình
// sẽ trỏ vào database thật. Vì vậy file này không được có `await`, và `npm test` nạp nó bằng --import.
import { mkdtempSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';

export const databaseUrl =
  process.env.TEST_DATABASE_URL || 'postgres://medilink:medilink@127.0.0.1:5433/medilink_test';
export const databaseName = new URL(databaseUrl).pathname.slice(1);
if (!/^[A-Za-z0-9_]+_test$/.test(databaseName)) {
  throw new Error(`Từ chối chạy test trên database "${databaseName}": tên phải kết thúc bằng _test.`);
}

export const uploadDir = mkdtempSync(path.join(os.tmpdir(), 'medilink-test-'));

Object.assign(process.env, {
  NODE_ENV: 'test',
  DATABASE_URL: databaseUrl,
  UPLOAD_DIR: uploadDir,
  APP_URL: 'http://localhost:5173',
  ALLOWED_ORIGINS: '',
  LIMIT_LOGIN: '5',
  LIMIT_LOGIN_IP: '10000',
  LIMIT_FORGOT: '10000',
  LIMIT_FORGOT_EMAIL: '10000',
  LIMIT_TOKEN: '10000',
  LIMIT_SEND_LINK: '10000',
  LIMIT_CONTACT: '10000',
});
