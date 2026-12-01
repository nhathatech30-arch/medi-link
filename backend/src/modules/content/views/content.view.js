import { toMedia } from '../../media/views/media.view.js';

export function toAdminBlock({ def, row, names }) {
  return {
    page: def.page,
    key: def.key,
    label: def.label,
    note: def.note ?? '',
    editor: def.editor ?? 'form',
    section: def.section ?? null,
    shared: Boolean(def.alsoOn),
    fields: def.fields,
    data: row?.data ?? null,
    version: row?.version ?? 0,
    updatedAt: row?.updated_at ?? null,
    updatedBy: row ? (names.get(row.updated_by) ?? null) : null,
  };
}

// Ảnh mà các khối đang dùng, để form hiện được hình xem trước.
export const toMediaMap = (images) => Object.fromEntries([...images].map(([id, row]) => [id, toMedia(row)]));

export const toRevision = (row, names) => ({
  id: row.id,
  version: row.version,
  data: row.data,
  savedAt: row.saved_at,
  savedBy: names.get(row.saved_by) ?? null,
});
