import { pool, withTransaction } from '../../../core/db.js';
import { badRequest, notFound, staleVersion } from '../../../core/errors.js';
import * as media from '../../media/services/media.service.js';
import * as model from '../models/event.model.js';
import { toPublicEvent } from '../views/event.view.js';

// Thao tác ghi chạy lần lượt để thứ tự trên mỗi trang không bị trùng.
function write(work) {
  return withTransaction(async (db) => {
    await db.query("SELECT pg_advisory_xact_lock(hashtext('medilink:events'))");
    return work(db);
  });
}

const imagesOf = (rows) => media.getMany(rows.map((r) => r.image_id));

export async function listEvents() {
  const rows = await model.listAll(pool);
  return { rows, images: await imagesOf(rows) };
}

export async function listPublicEvents(page) {
  const rows = await model.listPublic(pool, page);
  const images = await imagesOf(rows);
  return rows.map((row) => toPublicEvent(row, images));
}

async function result(id) {
  const row = await model.findById(pool, id);
  return { row, images: await imagesOf([row]) };
}

export async function createEvent({ placements, ...event }) {
  const id = await write(async (db) => {
    await media.lockForUse(db, [event.imageId]);
    const created = await model.insert(db, event);
    await model.setPlacements(db, created, placements);
    return created;
  });
  return result(id);
}

export async function updateEvent(id, { placements, version, ...event }) {
  await write(async (db) => {
    if (!(await model.findById(db, id))) throw notFound('Không tìm thấy sự kiện.');
    await media.lockForUse(db, [event.imageId]);
    if (!(await model.update(db, id, event, version))) throw staleVersion();
    await model.setPlacements(db, id, placements);
  });
  return result(id);
}

export async function deleteEvent(id) {
  await write(async (db) => {
    if (!(await model.remove(db, id))) throw notFound('Không tìm thấy sự kiện.');
  });
}

export async function reorderEvents(page, ids) {
  await write(async (db) => {
    const current = await model.idsOnPage(db, page);
    const same = current.length === ids.length && new Set(ids).size === ids.length;
    if (!same || !ids.every((id) => current.includes(id))) {
      throw badRequest('Danh sách sự kiện đã thay đổi, hãy tải lại trang rồi sắp xếp lại.');
    }
    await model.setOrder(db, page, ids);
  });
}

// Nạp dữ liệu ban đầu (trong giao dịch của script seed).
export async function seedEvent(db, { placements, ...event }) {
  const id = await model.insert(db, event);
  await model.setPlacements(db, id, placements);
}

media.registerUsage(async (db) =>
  (await model.imageUsage(db)).map((r) => ({ mediaId: r.image_id, label: `Sự kiện "${r.title}"` })),
);
