// Tạo Admin đầu tiên (hoặc khôi phục quyền Admin):
//   npm run create-admin -- ten@congty.vn "Họ Tên"
// Không truyền tham số thì hỏi trên màn hình. Link đặt mật khẩu được gửi qua email và in ra đây.
import { createInterface } from 'node:readline/promises';
import { z } from 'zod';
import { pool } from '../core/db.js';
import { email, requiredText } from '../core/validate.js';
import { ensureAdmin } from '../modules/users/services/users.service.js';

let terminal;
function ask(question) {
  terminal ??= createInterface({ input: process.stdin, output: process.stdout });
  return terminal.question(question);
}

try {
  const [argEmail, ...argName] = process.argv.slice(2);
  const input = {
    email: argEmail ?? (await ask('Email Admin: ')),
    fullName: argName.join(' ') || (await ask('Họ tên: ')),
  };
  const parsed = z.object({ email, fullName: requiredText(100, 'họ tên') }).safeParse(input);
  if (!parsed.success) throw new Error(parsed.error.issues.map((i) => i.message).join(' '));

  const { user, link, emailSent } = await ensureAdmin(parsed.data);
  console.log(`Admin: ${user.full_name} <${user.email}>`);
  console.log(emailSent ? 'Đã gửi email đặt mật khẩu.' : 'KHÔNG gửi được email — hãy dùng link dưới đây.');
  console.log(`Link đặt mật khẩu (chỉ dùng một lần, giữ kín):\n${link}`);
} catch (err) {
  console.error('Không tạo được Admin:', err.message || err.code);
  process.exitCode = 1;
} finally {
  terminal?.close();
  await pool.end();
}
