// Băm mật khẩu bằng scrypt có sẵn trong Node. Dạng lưu: scrypt$N$r$p$salt$hash.
import { randomBytes, scrypt as scryptCallback, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import { z } from 'zod';

const scrypt = promisify(scryptCallback);
const PARAMS = { N: 32768, r: 8, p: 1 };
const KEY_LENGTH = 64;
const maxmem = 128 * 1024 * 1024;

export const PASSWORD_MIN = 10;
export const passwordSchema = z
  .string({ error: 'Vui lòng nhập mật khẩu.' })
  .min(PASSWORD_MIN, `Mật khẩu cần ít nhất ${PASSWORD_MIN} ký tự.`)
  .max(200, 'Mật khẩu tối đa 200 ký tự.')
  .refine((v) => v.trim().length > 0, 'Mật khẩu không được chỉ gồm khoảng trắng.');

export async function hashPassword(password) {
  const salt = randomBytes(16);
  const hash = await scrypt(password, salt, KEY_LENGTH, { ...PARAMS, maxmem });
  return ['scrypt', PARAMS.N, PARAMS.r, PARAMS.p, salt.toString('base64'), hash.toString('base64')].join('$');
}

export async function verifyPassword(password, stored) {
  const [scheme, N, r, p, salt, hash] = String(stored).split('$');
  if (scheme !== 'scrypt' || !hash) return false;
  const expected = Buffer.from(hash, 'base64');
  const actual = await scrypt(password, Buffer.from(salt, 'base64'), expected.length, {
    N: Number(N),
    r: Number(r),
    p: Number(p),
    maxmem,
  });
  return timingSafeEqual(actual, expected);
}

// Dùng khi email không tồn tại, để thời gian trả lời giống trường hợp sai mật khẩu.
let dummy;
export async function burnPasswordCheck(password) {
  dummy ??= hashPassword(randomBytes(24).toString('hex'));
  await verifyPassword(password, await dummy);
}
