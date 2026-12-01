import { pool, withTransaction } from '../../../core/db.js';
import { badRequest, notFound, staleVersion } from '../../../core/errors.js';
import { getBlockData, registerBlockValidator } from '../../content/services/content.service.js';
import * as media from '../../media/services/media.service.js';
import * as model from '../models/partner.model.js';
import { PROVINCES } from '../models/provinces.js';
import { toPublicPartner } from '../views/partner.view.js';

const imagesOf = (rows) => media.getMany(rows.flatMap((r) => [r.logo_id, r.logo_round_id]));

export async function listPartners() {
  const rows = await model.list(pool);
  return { rows, images: await imagesOf(rows) };
}

export async function listPublicPartners() {
  const rows = await model.list(pool, { visibleOnly: true });
  const images = await imagesOf(rows);
  return rows.map((row) => toPublicPartner(row, images));
}

// Lựa chọn cho form: tỉnh, chú giải và nhóm lọc lấy từ nội dung trang Đối tác.
export async function getOptions() {
  const [legend, categories] = await Promise.all([
    getBlockData('partners', 'legend'),
    getBlockData('partners', 'categories'),
  ]);
  return {
    provinces: PROVINCES,
    legend: legend?.items ?? [],
    categories: (categories?.items ?? []).filter((c) => c.id !== 'all'),
  };
}

// Khoá chia sẻ hai khối để nhóm / chú giải không bị xoá trong lúc đang lưu đối tác.
async function checkReferences(db, partner) {
  const legend = await getBlockData('partners', 'legend', { db, lock: true });
  const categories = await getBlockData('partners', 'categories', { db, lock: true });
  const fields = {};
  if (!legend?.items.some((i) => i.id === partner.legendId)) fields.legendId = 'Chọn một nhóm chú giải.';
  if (partner.category === 'all' || !categories?.items.some((i) => i.id === partner.category)) {
    fields.category = 'Chọn một nhóm lọc.';
  }
  if (Object.keys(fields).length) throw badRequest('Vui lòng kiểm tra lại dữ liệu.', fields);
  await media.lockForUse(db, [partner.logoId, partner.logoRoundId]);
}

export function slugify(name) {
  return (
    name
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .replace(/[đĐ]/g, 'd')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .slice(0, 60)
      .replace(/^-+|-+$/g, '') || 'doi-tac'
  );
}

function write(work) {
  return withTransaction(async (db) => {
    await db.query("SELECT pg_advisory_xact_lock(hashtext('medilink:partners'))");
    return work(db);
  });
}

async function insert(db, partner, wantedSlug) {
  const base = wantedSlug || slugify(partner.name);
  const taken = await model.slugsStartingWith(db, base);
  let slug = base;
  for (let n = 2; taken.has(slug); n += 1) slug = `${base}-${n}`;
  return model.insert(db, slug, partner);
}

const result = async (row) => ({ row, images: await imagesOf([row]) });

export async function createPartner(partner) {
  return result(
    await write(async (db) => {
      await checkReferences(db, partner);
      return insert(db, partner);
    }),
  );
}

export async function updatePartner(id, { version, ...partner }) {
  return result(
    await write(async (db) => {
      if (!(await model.findById(db, id))) throw notFound('Không tìm thấy đối tác.');
      await checkReferences(db, partner);
      const row = await model.update(db, id, partner, version);
      if (!row) throw staleVersion();
      return row;
    }),
  );
}

export async function reorderPartners(ids) {
  await write(async (db) => {
    const current = (await model.list(db)).map((r) => r.id);
    const same = current.length === ids.length && new Set(ids).size === ids.length;
    if (!same || !ids.every((id) => current.includes(id))) {
      throw badRequest('Danh sách đối tác đã thay đổi, hãy tải lại trang rồi sắp xếp lại.');
    }
    await model.setOrder(db, ids);
  });
}

export async function seedPartner(db, { slug, ...partner }) {
  await checkReferences(db, partner);
  await insert(db, partner, slug);
}

// ---------- Luật cho các khối nội dung liên quan ----------

async function assertStillThere(db, items, column, label) {
  const ids = new Set(items.map((i) => i.id));
  const missing = (await model.list(db)).filter((p) => !ids.has(p[column]));
  if (missing.length) {
    const names = missing.map((p) => p.name).join(', ');
    throw badRequest(`Không xoá được ${label} đang có đối tác: ${names}.`, { items: `Đang được dùng bởi: ${names}` });
  }
}

registerBlockValidator('partners', 'legend', (db, data) => assertStillThere(db, data.items, 'legend_id', 'chú giải'));

registerBlockValidator('partners', 'categories', async (db, data) => {
  for (const required of ['all', 'potential']) {
    if (!data.items.some((i) => i.id === required)) {
      throw badRequest('Không được xoá nhóm "Tất cả" và "Đối tác tiềm năng".', { items: 'Thiếu nhóm bắt buộc.' });
    }
  }
  await assertStillThere(db, data.items, 'category', 'nhóm lọc');
});

registerBlockValidator('partners', 'map', (db, data) => {
  const provinces = data.pins.map((p) => p.province);
  if (new Set(provinces).size !== provinces.length) {
    throw badRequest('Mỗi tỉnh chỉ có một vị trí ghim.', { pins: 'Tỉnh bị trùng.' });
  }
});

media.registerUsage(async (db) =>
  (await model.list(db)).flatMap((p) =>
    [p.logo_id, p.logo_round_id]
      .filter(Boolean)
      .map((mediaId) => ({ mediaId, label: `Đối tác "${p.name}"` })),
  ),
);
