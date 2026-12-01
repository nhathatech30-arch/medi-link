export async function list(db) {
  const { rows } = await db.query('SELECT * FROM users ORDER BY created_at, id');
  return rows;
}

export async function findById(db, id, { lock = false } = {}) {
  const { rows } = await db.query(`SELECT * FROM users WHERE id = $1${lock ? ' FOR UPDATE' : ''}`, [id]);
  return rows[0] ?? null;
}

export async function findByEmail(db, email) {
  const { rows } = await db.query('SELECT * FROM users WHERE email = $1', [email]);
  return rows[0] ?? null;
}

// Trả về null nếu email đã có.
export async function insert(db, { email, fullName, role }) {
  const { rows } = await db.query(
    `INSERT INTO users (email, full_name, role) VALUES ($1, $2, $3)
     ON CONFLICT (email) DO NOTHING RETURNING *`,
    [email, fullName, role],
  );
  return rows[0] ?? null;
}

export async function updateProfile(db, id, { fullName, role }) {
  const { rows } = await db.query(
    'UPDATE users SET full_name = $2, role = $3, updated_at = now() WHERE id = $1 RETURNING *',
    [id, fullName, role],
  );
  return rows[0];
}

export async function updateStatus(db, id, status) {
  const { rows } = await db.query('UPDATE users SET status = $2, updated_at = now() WHERE id = $1 RETURNING *', [
    id,
    status,
  ]);
  return rows[0];
}

// `temporary`: mật khẩu do người khác đặt, chủ tài khoản phải đổi ở lần đăng nhập sau.
export async function setPasswordHash(db, id, hash, { temporary = false } = {}) {
  const { rows } = await db.query(
    `UPDATE users
        SET password_hash = $2,
            must_change_password = $3,
            status = CASE WHEN status = 'invited' AND $2::text IS NOT NULL THEN 'active' ELSE status END,
            updated_at = now()
      WHERE id = $1 RETURNING *`,
    [id, hash, temporary],
  );
  return rows[0];
}

export async function touchLogin(db, id) {
  await db.query('UPDATE users SET last_login_at = now() WHERE id = $1', [id]);
}

// Số Admin khác (ngoài `exceptId`) vẫn đăng nhập được.
export async function countOtherUsableAdmins(db, exceptId) {
  const { rows } = await db.query(
    `SELECT count(*)::int AS n FROM users
      WHERE role = 'admin' AND status = 'active' AND password_hash IS NOT NULL AND id <> $1`,
    [exceptId],
  );
  return rows[0].n;
}

export async function namesByIds(db, ids) {
  const { rows } = await db.query('SELECT id, full_name FROM users WHERE id = ANY($1::int[])', [ids]);
  return new Map(rows.map((r) => [r.id, r.full_name]));
}
