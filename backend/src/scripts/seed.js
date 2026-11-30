// npm run seed — nạp nội dung hiện có của website vào cơ sở dữ liệu (đọc backend/seeds/*.json,
// do frontend/scripts/export-seed.mjs xuất ra). Chạy lại được: chỉ thêm phần còn thiếu, không ghi đè.
import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import { config } from '../core/config.js';
import { pool } from '../core/db.js';
import { runSeed } from './seedData.js';

try {
  const summary = await runSeed({
    readSeed: async (name) =>
      JSON.parse(await readFile(path.join(config.backendRoot, 'seeds', `${name}.json`), 'utf8')),
    // Kích thước ảnh có sẵn đọc từ frontend/public (không có thì để trống).
    inspectImage: async (url) => {
      const file = path.join(config.backendRoot, '../frontend/public', url);
      try {
        const [{ size }, meta] = await Promise.all([stat(file), sharp(file).metadata()]);
        return { sizeBytes: size, width: Math.round(meta.width), height: Math.round(meta.height) };
      } catch {
        return { sizeBytes: null, width: null, height: null };
      }
    },
  });
  console.log(
    `Đã nạp: ${summary.blocks} khối nội dung, ${summary.events} sự kiện, ${summary.partners} đối tác.`,
  );
} catch (err) {
  console.error('Nạp dữ liệu thất bại:', err.message || err.code, err.fields ?? '');
  process.exitCode = 1;
} finally {
  await pool.end();
}
