export async function listByPages(db, pages) {
  const { rows } = await db.query('SELECT * FROM content_blocks WHERE page = ANY($1::text[])', [pages]);
  return rows;
}

export async function listAll(db) {
  const { rows } = await db.query('SELECT * FROM content_blocks');
  return rows;
}

// lock: 'update' khi sửa; 'share' khi module khác cần dữ liệu không đổi trong giao dịch.
export async function find(db, page, key, { lock } = {}) {
  const suffix = lock === 'update' ? ' FOR UPDATE' : lock === 'share' ? ' FOR SHARE' : '';
  const { rows } = await db.query(`SELECT * FROM content_blocks WHERE page = $1 AND key = $2${suffix}`, [page, key]);
  return rows[0] ?? null;
}

export async function insertIfMissing(db, { page, key, data }) {
  const { rowCount } = await db.query(
    'INSERT INTO content_blocks (page, key, data) VALUES ($1, $2, $3) ON CONFLICT DO NOTHING',
    [page, key, JSON.stringify(data)],
  );
  return rowCount === 1;
}

export async function update(db, { page, key, data, userId }) {
  const { rows } = await db.query(
    `UPDATE content_blocks SET data = $3, version = version + 1, updated_at = now(), updated_by = $4
      WHERE page = $1 AND key = $2 RETURNING *`,
    [page, key, JSON.stringify(data), userId],
  );
  return rows[0];
}

const KEEP_REVISIONS = 50;

export async function addRevision(db, block) {
  await db.query(
    `INSERT INTO content_revisions (page, key, data, version, saved_at, saved_by)
     VALUES ($1, $2, $3, $4, $5, $6)`,
    [block.page, block.key, JSON.stringify(block.data), block.version, block.updated_at, block.updated_by],
  );
  await db.query('DELETE FROM content_revisions WHERE page = $1 AND key = $2 AND version <= $3', [
    block.page,
    block.key,
    block.version - KEEP_REVISIONS,
  ]);
}

export async function listRevisions(db, page, key) {
  const { rows } = await db.query(
    'SELECT * FROM content_revisions WHERE page = $1 AND key = $2 ORDER BY version DESC',
    [page, key],
  );
  return rows;
}

export async function findRevision(db, page, key, id) {
  const { rows } = await db.query('SELECT * FROM content_revisions WHERE page = $1 AND key = $2 AND id = $3', [
    page,
    key,
    id,
  ]);
  return rows[0] ?? null;
}
