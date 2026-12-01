// Điểm chạy backend.
import { createApp } from './app.js';
import { drain } from './core/background.js';
import { config } from './core/config.js';
import { pool } from './core/db.js';

try {
  await pool.query('SELECT 1 FROM users LIMIT 1');
} catch (err) {
  console.error('Chưa dùng được cơ sở dữ liệu:', err.message || err.code);
  console.error('Hãy chạy "docker compose up -d" rồi "npm run setup" (xem backend/README.md).');
  process.exit(1);
}

// Mặc định chỉ nghe trên máy này; đặt HOST=0.0.0.0 nếu reverse proxy nằm ở máy khác.
const host = process.env.HOST || '127.0.0.1';
const server = createApp().listen(config.port, host, (err) => {
  if (err) {
    console.error('Không mở được cổng:', err.message);
    process.exit(1);
  }
  console.log(`MEDI-LINK backend: http://${host}:${config.port}`);
});

let stopping = false;
async function stop() {
  if (stopping) return;
  stopping = true;
  server.close();
  await drain();
  await pool.end();
  process.exit(0);
}
process.on('SIGINT', stop);
process.on('SIGTERM', stop);
