export async function list(db, { page, type } = {}) {
  const { rows } = await db.query(
    `SELECT * FROM media
      WHERE ($1::text IS NULL OR page = $1) AND ($2::text IS NULL OR type = $2)
      ORDER BY kind DESC, id DESC`,
    [page ?? null, type ?? null],
  );
  return rows;
}

export async function findByIds(db, ids) {
  const { rows } = await db.query('SELECT * FROM media WHERE id = ANY($1::int[])', [ids]);
  return rows;
}

export async function findById(db, id, { lock = false } = {}) {
  const { rows } = await db.query(`SELECT * FROM media WHERE id = $1${lock ? ' FOR UPDATE' : ''}`, [id]);
  return rows[0] ?? null;
}

export async function shareLock(db, ids, type) {
  const { rows } = await db.query(
    'SELECT id FROM media WHERE id = ANY($1::int[]) AND type = $2 ORDER BY id FOR SHARE',
    [ids, type],
  );
  return rows.map((r) => r.id);
}

export async function findSame(db, { page, url, alt }) {
  const { rows } = await db.query('SELECT * FROM media WHERE page = $1 AND url = $2 AND alt = $3', [page, url, alt]);
  return rows[0] ?? null;
}

export async function insert(db, m) {
  const { rows } = await db.query(
    `INSERT INTO media (page, kind, url, alt, width, height, size_bytes, uploaded_by, type)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING *`,
    [m.page, m.kind, m.url, m.alt, m.width, m.height, m.sizeBytes, m.uploadedBy ?? null, m.type ?? 'image'],
  );
  return rows[0];
}

export async function updateAlt(db, id, alt) {
  const { rows } = await db.query('UPDATE media SET alt = $2, updated_at = now() WHERE id = $1 RETURNING *', [
    id,
    alt,
  ]);
  return rows[0] ?? null;
}

export async function replaceFile(db, id, m) {
  const { rows } = await db.query(
    `UPDATE media SET kind = 'upload', url = $2, width = $3, height = $4, size_bytes = $5, uploaded_by = $6,
            updated_at = now()
      WHERE id = $1 RETURNING *`,
    [id, m.url, m.width, m.height, m.sizeBytes, m.uploadedBy],
  );
  return rows[0];
}

export async function remove(db, id) {
  await db.query('DELETE FROM media WHERE id = $1', [id]);
}

export async function countByUrl(db, url) {
  const { rows } = await db.query('SELECT count(*)::int AS n FROM media WHERE url = $1', [url]);
  return rows[0].n;
}
