export async function insert(db, { userId, tokenHash, purpose, expiresAt }) {
  await db.query(
    'INSERT INTO password_tokens (user_id, token_hash, purpose, expires_at) VALUES ($1, $2, $3, $4)',
    [userId, tokenHash, purpose, expiresAt],
  );
}

// `lock`: giữ dòng trong giao dịch để một link không bị dùng hai lần cùng lúc.
export async function findUsable(db, tokenHash, { lock = false } = {}) {
  const { rows } = await db.query(
    `SELECT id, user_id, purpose, expires_at FROM password_tokens
      WHERE token_hash = $1 AND used_at IS NULL AND expires_at > now()${lock ? ' FOR UPDATE' : ''}`,
    [tokenHash],
  );
  return rows[0] ?? null;
}

export async function invalidateForUser(db, userId) {
  await db.query('UPDATE password_tokens SET used_at = now() WHERE user_id = $1 AND used_at IS NULL', [userId]);
}
