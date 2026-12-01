export async function insert(db, r) {
  const { rows } = await db.query(
    `INSERT INTO contact_requests (source, last_name, first_name, email, phone, topic, topic_label, message)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *`,
    [r.source, r.lastName, r.firstName, r.email, r.phone, r.topic, r.topicLabel, r.message],
  );
  return rows[0];
}

export async function findById(db, id) {
  const { rows } = await db.query('SELECT * FROM contact_requests WHERE id = $1', [id]);
  return rows[0] ?? null;
}

export async function list(db, { status, emailStatus, q, limit, offset }) {
  const where = [];
  const params = [];
  const add = (sql, value) => {
    params.push(value);
    where.push(sql.replaceAll('?', `$${params.length}`));
  };
  if (status) add('status = ?', status);
  // "Chưa gửi được" gồm cả thư còn chờ / kẹt giữa chừng.
  if (emailStatus === 'unsent') where.push("email_status <> 'sent'");
  else if (emailStatus) add('email_status = ?', emailStatus);
  if (q) {
    // Ký tự % _ \ do người dùng gõ được hiểu là chữ thường.
    add(
      "concat_ws(' ', last_name, first_name, email, phone, message) ILIKE ?",
      `%${q.replace(/[\\%_]/g, '\\$&')}%`,
    );
  }
  const filter = where.length ? `WHERE ${where.join(' AND ')}` : '';
  const total = await db.query(`SELECT count(*)::int AS n FROM contact_requests ${filter}`, params);
  const { rows } = await db.query(
    `SELECT * FROM contact_requests ${filter} ORDER BY created_at DESC, id DESC
      LIMIT $${params.length + 1} OFFSET $${params.length + 2}`,
    [...params, limit, offset],
  );
  return { rows, total: total.rows[0].n };
}

export async function counts(db) {
  const { rows } = await db.query(
    `SELECT count(*) FILTER (WHERE status = 'new')::int AS new,
            count(*) FILTER (WHERE email_status <> 'sent')::int AS unsent
       FROM contact_requests`,
  );
  return rows[0];
}

export async function update(db, id, { status, note, userId }) {
  const { rows } = await db.query(
    `UPDATE contact_requests SET
        note = COALESCE($3, note),
        handled_by = CASE WHEN $2::text IS NULL OR $2 = status THEN handled_by
                          WHEN $2 = 'done' THEN $4::int ELSE NULL END,
        handled_at = CASE WHEN $2::text IS NULL OR $2 = status THEN handled_at
                          WHEN $2 = 'done' THEN now() ELSE NULL END,
        status = COALESCE($2, status)
      WHERE id = $1 RETURNING *`,
    [id, status ?? null, note ?? null, userId],
  );
  return rows[0] ?? null;
}

export async function remove(db, id) {
  const { rowCount } = await db.query('DELETE FROM contact_requests WHERE id = $1', [id]);
  return rowCount === 1;
}

// Giành quyền gửi: chỉ một tiến trình gửi một yêu cầu tại một thời điểm.
export async function claimEmail(db, id) {
  const { rows } = await db.query(
    `UPDATE contact_requests SET email_status = 'sending', email_tried_at = now()
      WHERE id = $1 AND (email_status <> 'sending' OR email_tried_at < now() - interval '2 minutes')
      RETURNING *`,
    [id],
  );
  return rows[0] ?? null;
}

export async function finishEmail(db, id, error) {
  const { rows } = await db.query(
    `UPDATE contact_requests SET
        email_status = CASE WHEN $2::text IS NULL THEN 'sent' ELSE 'failed' END,
        email_error = COALESCE($2, ''),
        email_sent_at = CASE WHEN $2::text IS NULL THEN now() ELSE email_sent_at END
      WHERE id = $1 RETURNING *`,
    [id, error],
  );
  return rows[0] ?? null;
}

export async function getSetting(db, key) {
  const { rows } = await db.query('SELECT value FROM settings WHERE key = $1', [key]);
  return rows[0]?.value ?? null;
}

export async function setSetting(db, key, value) {
  await db.query(
    `INSERT INTO settings (key, value) VALUES ($1, $2)
     ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = now()`,
    [key, JSON.stringify(value)],
  );
}
