const COLUMNS = [
  'name',
  'region',
  'province',
  'type',
  'category',
  'legend_id',
  'card_label',
  'summary',
  'description',
  'detail_url',
  'logo_id',
  'logo_round_id',
  'logo_text',
  'coming_soon',
  'hidden',
];

const values = (p) => [
  p.name,
  p.region,
  p.province,
  p.type,
  p.category,
  p.legendId,
  p.cardLabel,
  p.summary,
  p.description,
  p.detailUrl,
  p.logoId,
  p.logoRoundId,
  p.logoText,
  p.comingSoon,
  p.hidden,
];

export async function list(db, { visibleOnly = false } = {}) {
  const { rows } = await db.query(
    `SELECT * FROM partners ${visibleOnly ? 'WHERE NOT hidden' : ''} ORDER BY position, id`,
  );
  return rows;
}

export async function findById(db, id) {
  const { rows } = await db.query('SELECT * FROM partners WHERE id = $1', [id]);
  return rows[0] ?? null;
}

export async function slugsStartingWith(db, base) {
  const { rows } = await db.query("SELECT slug FROM partners WHERE slug = $1 OR slug LIKE $1 || '-%'", [base]);
  return new Set(rows.map((r) => r.slug));
}

export async function insert(db, slug, partner) {
  const params = COLUMNS.map((_, i) => `$${i + 2}`).join(', ');
  const { rows } = await db.query(
    `INSERT INTO partners (slug, ${COLUMNS.join(', ')}, position)
     SELECT $1, ${params}, COALESCE(max(position), 0) + 1 FROM partners
     RETURNING *`,
    [slug, ...values(partner)],
  );
  return rows[0];
}

export async function update(db, id, partner, version) {
  const sets = COLUMNS.map((column, i) => `${column} = $${i + 3}`).join(', ');
  const { rows } = await db.query(
    `UPDATE partners SET ${sets}, version = version + 1, updated_at = now()
      WHERE id = $1 AND version = $2 RETURNING *`,
    [id, version, ...values(partner)],
  );
  return rows[0] ?? null;
}

export async function setOrder(db, ids) {
  await db.query(
    `UPDATE partners p SET position = o.position
       FROM unnest($1::int[]) WITH ORDINALITY AS o (id, position) WHERE p.id = o.id`,
    [ids],
  );
}
