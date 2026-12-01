const SELECT = `
  SELECT e.*, COALESCE(jsonb_object_agg(p.page, p.position) FILTER (WHERE p.page IS NOT NULL), '{}') AS placements
    FROM events e LEFT JOIN event_placements p ON p.event_id = e.id`;

export async function listAll(db) {
  const { rows } = await db.query(`${SELECT} GROUP BY e.id ORDER BY e.id`);
  return rows;
}

export async function findById(db, id) {
  const { rows } = await db.query(`${SELECT} WHERE e.id = $1 GROUP BY e.id`, [id]);
  return rows[0] ?? null;
}

export async function listPublic(db, page) {
  const { rows } = await db.query(
    `SELECT e.* FROM events e JOIN event_placements p ON p.event_id = e.id
      WHERE p.page = $1 AND NOT e.hidden ORDER BY p.position, e.id`,
    [page],
  );
  return rows;
}

export async function insert(db, e) {
  const { rows } = await db.query(
    `INSERT INTO events (meta, title, excerpt, href, image_id, hidden)
     VALUES ($1, $2, $3, $4, $5, $6) RETURNING id`,
    [e.meta, e.title, e.excerpt, e.href, e.imageId, e.hidden],
  );
  return rows[0].id;
}

// Trả về false nếu phiên bản đã cũ.
export async function update(db, id, e, version) {
  const { rowCount } = await db.query(
    `UPDATE events SET meta = $2, title = $3, excerpt = $4, href = $5, image_id = $6, hidden = $7,
            version = version + 1, updated_at = now()
      WHERE id = $1 AND version = $8`,
    [id, e.meta, e.title, e.excerpt, e.href, e.imageId, e.hidden, version],
  );
  return rowCount === 1;
}

export async function remove(db, id) {
  const { rowCount } = await db.query('DELETE FROM events WHERE id = $1', [id]);
  return rowCount === 1;
}

// Trang mới được thêm thì xếp cuối; trang đã có giữ nguyên thứ tự.
export async function setPlacements(db, eventId, pages) {
  await db.query('DELETE FROM event_placements WHERE event_id = $1 AND page <> ALL($2::text[])', [eventId, pages]);
  for (const page of pages) {
    await db.query(
      `INSERT INTO event_placements (event_id, page, position)
       SELECT $1, $2, COALESCE(max(position), 0) + 1 FROM event_placements WHERE page = $2
       ON CONFLICT (event_id, page) DO NOTHING`,
      [eventId, page],
    );
  }
}

export async function idsOnPage(db, page) {
  const { rows } = await db.query('SELECT event_id FROM event_placements WHERE page = $1', [page]);
  return rows.map((r) => r.event_id);
}

export async function setOrder(db, page, ids) {
  await db.query(
    `UPDATE event_placements p SET position = o.position
       FROM unnest($2::int[]) WITH ORDINALITY AS o (event_id, position)
      WHERE p.page = $1 AND p.event_id = o.event_id`,
    [page, ids],
  );
}

export async function imageUsage(db) {
  const { rows } = await db.query('SELECT image_id, title FROM events WHERE image_id IS NOT NULL');
  return rows;
}
