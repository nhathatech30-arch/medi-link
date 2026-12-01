// Cấu hình đọc từ biến môi trường (xem backend/.env.example).
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const backendRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

export function loadConfig(env = process.env) {
  const nodeEnv = env.NODE_ENV || 'development';
  const production = nodeEnv === 'production';

  // Production không được chạy bằng giá trị mặc định dành cho máy phát triển.
  if (production) {
    for (const name of ['DATABASE_URL', 'APP_URL', 'SMTP_HOST', 'MAIL_FROM']) {
      if (!env[name]) throw new Error(`Thiếu biến môi trường ${name}`);
    }
  }

  const int = (value, fallback) => (value ? Number.parseInt(value, 10) : fallback);
  const appUrl = (env.APP_URL || 'http://localhost:5173').replace(/\/+$/, '');
  const extraOrigins = (env.ALLOWED_ORIGINS || '')
    .split(',')
    .map((s) => s.trim().replace(/\/+$/, ''))
    .filter(Boolean);

  return {
    nodeEnv,
    production,
    port: int(env.PORT, 4000),
    databaseUrl: env.DATABASE_URL || 'postgres://medilink:medilink@127.0.0.1:5433/medilink',
    appUrl,
    allowedOrigins: [...new Set([new URL(appUrl).origin, ...extraOrigins])],
    cookieSecure: env.COOKIE_SECURE ? env.COOKIE_SECURE === 'true' : production,
    trustProxy: int(env.TRUST_PROXY, 0),
    uploadDir: env.UPLOAD_DIR ? path.resolve(env.UPLOAD_DIR) : path.join(backendRoot, 'uploads'),
    backendRoot,
    smtp: {
      host: env.SMTP_HOST || '127.0.0.1',
      port: int(env.SMTP_PORT, 1025),
      secure: env.SMTP_SECURE === 'true',
      user: env.SMTP_USER || '',
      pass: env.SMTP_PASS || '',
    },
    mailFrom: env.MAIL_FROM || 'MEDI-LINK <no-reply@medilinkvn.com>',
    maxVideoMb: int(env.MAX_VIDEO_MB, 100),
    sessionTtlMs: 7 * 24 * 60 * 60 * 1000,
    inviteTtlMs: 48 * 60 * 60 * 1000,
    resetTtlMs: 60 * 60 * 1000,
    // Số lần tối đa trong mỗi khoảng thời gian (chống dò mật khẩu và gửi rác).
    limits: {
      login: int(env.LIMIT_LOGIN, 10), // mỗi IP + email / 15 phút, chỉ tính lần sai
      loginPerIp: int(env.LIMIT_LOGIN_IP, 50), // mỗi IP / 15 phút, chỉ tính lần sai
      forgot: int(env.LIMIT_FORGOT, 5), // mỗi IP / 15 phút
      forgotPerEmail: int(env.LIMIT_FORGOT_EMAIL, 3), // mỗi email / giờ
      token: int(env.LIMIT_TOKEN, 30), // mở / dùng link đặt mật khẩu, mỗi IP / 15 phút
      sendLink: int(env.LIMIT_SEND_LINK, 30), // Admin gửi link, mỗi IP / 15 phút
      contact: int(env.LIMIT_CONTACT, 5), // mỗi IP / 10 phút
    },
  };
}

export const config = loadConfig();
