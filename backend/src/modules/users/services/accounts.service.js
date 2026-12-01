// Phần đọc / ghi tài khoản mà module khác (auth, content…) được dùng. Không phụ thuộc module auth.
import { pool } from '../../../core/db.js';
import * as users from '../models/user.model.js';

export const findById = users.findById;
export const findByEmail = users.findByEmail;
export const setPassword = users.setPasswordHash;
export const touchLogin = users.touchLogin;

export async function namesByIds(ids, db = pool) {
  const wanted = [...new Set(ids.filter(Boolean))];
  return wanted.length ? users.namesByIds(db, wanted) : new Map();
}
