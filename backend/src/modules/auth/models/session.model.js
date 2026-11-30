export async function insert(db, { tokenHash, userId, expiresAt }) {
  await db.query('DELETE FROM sessions WHERE user_id = $1 AND expires_at < now()', [userId]);
  await db.query('INSERT INTO sessions (token_hash, user_id, expires_at) VALUES ($1, $2, $3)', [
    tokenHash,
    userId,
    expiresAt,
  ]);
}

export async function findUserId(db, tokenHash) {
  const { rows } = await db.query('SELECT user_id FROM sessions WHERE token_hash = $1 AND expires_at > now()', [
    tokenHash,
  ]);
  return rows[0]?.user_id ?? null;
}

export async function remove(db, tokenHash) {
  await db.query('DELETE FROM sessions WHERE token_hash = $1', [tokenHash]);
}

export async function removeForUser(db, userId, exceptTokenHash = null) {
  await db.query('DELETE FROM sessions WHERE user_id = $1 AND token_hash IS DISTINCT FROM $2', [
    userId,
    exceptTokenHash,
  ]);
}
