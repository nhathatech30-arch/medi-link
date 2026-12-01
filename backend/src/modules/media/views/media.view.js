export const toMedia = (row, usage) => ({
  id: row.id,
  page: row.page,
  type: row.type,
  kind: row.kind,
  url: row.url,
  alt: row.alt,
  width: row.width,
  height: row.height,
  sizeBytes: row.size_bytes,
  updatedAt: row.updated_at,
  ...(usage ? { usage } : {}),
});
