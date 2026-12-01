// npm run migrate — tạo / cập nhật bảng.
import { migrate } from '../core/migrate.js';
import { pool } from '../core/db.js';

try {
  const applied = await migrate({ log: console.log });
  console.log(applied.length ? `Xong (${applied.length} file).` : 'Cơ sở dữ liệu đã mới nhất.');
} catch (err) {
  console.error('Migration thất bại:', err.message || err.code);
  process.exitCode = 1;
} finally {
  await pool.end();
}
