// Chạy các file SQL trong backend/migrations theo thứ tự tên, mỗi file đúng một lần.
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { config } from './config.js';
import { withTransaction } from './db.js';

export async function migrate({ log = () => {} } = {}) {
  const dir = path.join(config.backendRoot, 'migrations');
  const files = (await readdir(dir)).filter((f) => f.endsWith('.sql')).sort();

  return withTransaction(async (db) => {
    // Khoá để hai tiến trình không chạy migration cùng lúc.
    await db.query("SELECT pg_advisory_xact_lock(hashtext('medilink:migrate'))");
    await db.query(
      'CREATE TABLE IF NOT EXISTS schema_migrations (name text PRIMARY KEY, applied_at timestamptz NOT NULL DEFAULT now())',
    );
    const { rows } = await db.query('SELECT name FROM schema_migrations');
    const done = new Set(rows.map((r) => r.name));
    const applied = [];
    for (const file of files) {
      if (done.has(file)) continue;
      await db.query(await readFile(path.join(dir, file), 'utf8'));
      await db.query('INSERT INTO schema_migrations (name) VALUES ($1)', [file]);
      applied.push(file);
      log(`Đã chạy ${file}`);
    }
    return applied;
  });
}
