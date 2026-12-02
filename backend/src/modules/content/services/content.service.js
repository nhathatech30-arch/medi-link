import { pool, withTransaction } from '../../../core/db.js';
import { badRequest, conflict, notFound, staleVersion } from '../../../core/errors.js';
import { parse } from '../../../core/validate.js';
import * as media from '../../media/services/media.service.js';
import { namesByIds } from '../../users/services/accounts.service.js';
import * as model from '../models/content.model.js';
import { BLOCKS, blockLabel, blocksForAdminPage, findBlock } from '../models/blocks.js';
import { buildSchema, collectMediaIds, toPublic } from './fields.js';

// Module khác đăng ký luật riêng cho một khối, ví dụ: không xoá nhóm đang có đối tác.
const validators = new Map();
export const registerBlockValidator = (page, key, check) => validators.set(`${page}/${key}`, check);

const requireBlock = (page, key) => {
  const block = findBlock(page, key);
  if (!block) throw notFound('Không có khối nội dung này.');
  return block;
};

// Dữ liệu thô của một khối (cho module khác). lock: giữ không cho sửa đến hết giao dịch.
export async function getBlockData(page, key, { db = pool, lock = false } = {}) {
  const row = await model.find(db, page, key, { lock: lock ? 'share' : undefined });
  return row?.data ?? null;
}

// Nội dung công khai của một trang: { <key>: dữ liệu đúng hình dạng frontend cần }.
export async function getPublicBlocks(page) {
  const rows = await model.listByPages(pool, [page]);
  const known = rows.map((row) => ({ row, def: findBlock(row.page, row.key) })).filter((x) => x.def);
  const ids = known.flatMap(({ row, def }) => [...collectMediaIds(def.fields, row.data)]);
  const images = await media.getMany(ids);
  return Object.fromEntries(
    known.map(({ row, def }) => {
      const styled = [];
      const data = toPublic(def.fields, row.data, images, styled);
      return [row.key, styled.length ? { ...data, $styled: styled } : data];
    }),
  );
}

export async function getAdminPage(page) {
  const defs = blocksForAdminPage(page);
  const rows = await model.listByPages(pool, [...new Set(defs.map((d) => d.page))]);
  const names = await namesByIds(rows.map((r) => r.updated_by));
  const found = new Map(rows.map((r) => [`${r.page}/${r.key}`, r]));
  const blocks = defs.map((def) => ({ def, row: found.get(`${def.page}/${def.key}`) ?? null }));
  const ids = blocks.flatMap(({ def, row }) => (row ? [...collectMediaIds(def.fields, row.data)] : []));
  return { blocks, names, images: await media.getMany(ids) };
}

// Danh sách cố định: đúng các mục cũ, đúng thứ tự.
function checkFixedLists(def, before, after) {
  for (const [key, field] of Object.entries(def.fields)) {
    if (field.type !== 'list' || !field.fixed) continue;
    const ids = (items) => (items ?? []).map((i) => i.id).join(',');
    if (ids(before[key]) !== ids(after[key])) {
      throw badRequest('Danh sách này không thêm, xoá hay đổi thứ tự được.', { [key]: 'Danh sách cố định.' });
    }
  }
}

async function save(db, def, current, input, userId) {
  const data = parse(buildSchema(def.fields), input, 'Vui lòng kiểm tra lại các ô được báo lỗi.');
  checkFixedLists(def, current.data, data);
  for (const type of ['image', 'video']) {
    await media.lockForUse(db, [...collectMediaIds(def.fields, data, [type])], type);
  }
  await validators.get(`${def.page}/${def.key}`)?.(db, data);
  await model.addRevision(db, current);
  return model.update(db, { page: def.page, key: def.key, data, userId });
}

async function modify(page, key, version, userId, pickData) {
  const def = requireBlock(page, key);
  const row = await withTransaction(async (db) => {
    const current = await model.find(db, page, key, { lock: 'update' });
    if (!current) throw conflict('Khối này chưa có dữ liệu. Hãy chạy "npm run seed" ở backend.', 'not_seeded');
    if (current.version !== version) throw staleVersion();
    return save(db, def, current, await pickData(db), userId);
  });
  const [names, images] = await Promise.all([
    namesByIds([row.updated_by]),
    media.getMany([...collectMediaIds(def.fields, row.data)]),
  ]);
  return { def, row, names, images };
}

export const saveBlock = (page, key, { data, version }, userId) => modify(page, key, version, userId, () => data);

export async function listRevisions(page, key) {
  requireBlock(page, key);
  const rows = await model.listRevisions(pool, page, key);
  return { rows, names: await namesByIds(rows.map((r) => r.saved_by)) };
}

// Khôi phục = lưu lại nội dung cũ thành phiên bản mới (vẫn kiểm dữ liệu như bình thường).
export const restoreRevision = (page, key, revisionId, version, userId) =>
  modify(page, key, version, userId, async (db) => {
    const revision = await model.findRevision(db, page, key, revisionId);
    if (!revision) throw notFound('Không tìm thấy phiên bản này.');
    return revision.data;
  });

// Nạp dữ liệu ban đầu: chỉ thêm khối còn thiếu, không bao giờ ghi đè nội dung đã sửa.
export async function seedBlock(db, { page, key, data }) {
  const def = requireBlock(page, key);
  const checked = parse(buildSchema(def.fields), data, `Dữ liệu ban đầu của ${page}/${key} không hợp lệ.`);
  return model.insertIfMissing(db, { page, key, data: checked });
}

// Mục menu không có mục con nào đang hiện thì bấm vào phải đi được đâu đó.
registerBlockValidator('layout', 'header', (db, data) => {
  const fields = {};
  data.nav.forEach((item, i) => {
    if (!item.href && !item.children.some((child) => !child.hidden)) {
      fields[`nav.${i}.href`] = 'Nhập liên kết, hoặc thêm ít nhất một mục con đang hiện.';
    }
  });
  if (Object.keys(fields).length) throw badRequest('Vui lòng kiểm tra lại các ô được báo lỗi.', fields);
});

// Cho thư viện ảnh biết ảnh nào đang được dùng.
media.registerUsage(async (db) => {
  const rows = await model.listAll(db);
  const labels = new Map(BLOCKS.map((b) => [`${b.page}/${b.key}`, blockLabel(b)]));
  return rows.flatMap((row) => {
    const def = findBlock(row.page, row.key);
    if (!def) return [];
    return [...collectMediaIds(def.fields, row.data)].map((mediaId) => ({
      mediaId,
      label: labels.get(`${row.page}/${row.key}`),
    }));
  });
});
