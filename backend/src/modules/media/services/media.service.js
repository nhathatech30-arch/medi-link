import { pool, withTransaction } from '../../../core/db.js';
import { badRequest, conflict, notFound } from '../../../core/errors.js';
import * as model from '../models/media.model.js';
import { deleteStoredFile, storeImage } from './image.service.js';
import { storeVideo } from './video.service.js';

// Mỗi module dùng ảnh đăng ký một hàm trả về [{ mediaId, label }].
const usageProviders = [];
export const registerUsage = (provider) => usageProviders.push(provider);

async function usageMap(db) {
  const map = new Map();
  for (const provider of usageProviders) {
    for (const { mediaId, label } of await provider(db)) {
      if (!map.has(mediaId)) map.set(mediaId, new Set());
      map.get(mediaId).add(label);
    }
  }
  return map;
}

export async function getMany(ids, db = pool) {
  const wanted = [...new Set(ids.filter(Boolean))];
  if (!wanted.length) return new Map();
  return new Map((await model.findByIds(db, wanted)).map((m) => [m.id, m]));
}

// Gọi trong giao dịch trước khi lưu nơi dùng ảnh / video: tệp phải còn, đúng loại,
// và không bị xoá cho tới khi lưu xong.
export async function lockForUse(db, ids, type = 'image') {
  const wanted = [...new Set(ids.filter(Boolean))];
  if (!wanted.length) return;
  const found = await model.shareLock(db, wanted, type);
  if (found.length !== wanted.length) {
    const name = type === 'video' ? 'video' : 'ảnh';
    throw badRequest(`Có ${name} không còn trong thư viện. Hãy chọn ${name} khác.`);
  }
}

export async function list(filter) {
  const [rows, usage] = await Promise.all([model.list(pool, filter), usageMap(pool)]);
  return rows.map((row) => ({ row, usage: [...(usage.get(row.id) ?? [])] }));
}

export async function upload({ buffer, page, alt, userId }) {
  const file = await storeImage(buffer);
  try {
    return await model.insert(pool, { ...file, page, alt, kind: 'upload', uploadedBy: userId });
  } catch (err) {
    await deleteStoredFile(file.url);
    throw err;
  }
}

// `tempPath`: tệp multer đã ghi vào thư mục tạm.
export async function uploadVideo({ tempPath, page, alt, userId }) {
  const file = await storeVideo(tempPath);
  try {
    return await model.insert(pool, { ...file, page, alt, kind: 'upload', type: 'video', uploadedBy: userId });
  } catch (err) {
    await deleteStoredFile(file.url);
    throw err;
  }
}

export async function updateAlt(id, alt) {
  const row = await model.updateAlt(pool, id, alt);
  if (!row) throw notFound('Không tìm thấy ảnh.');
  return row;
}

// Xoá tệp cũ khi không còn dòng nào trỏ tới.
async function cleanup(url) {
  if ((await model.countByUrl(pool, url)) === 0) await deleteStoredFile(url);
}

// Thay tệp ảnh: mọi nơi đang dùng đổi theo.
export async function replace(id, { buffer, userId }) {
  const file = await storeImage(buffer);
  let result;
  try {
    result = await withTransaction(async (db) => {
      const current = await model.findById(db, id, { lock: true });
      if (!current) throw notFound('Không tìm thấy ảnh.');
      if (current.type !== 'image') throw badRequest('Chỉ thay được tệp ảnh. Với video, hãy tải video mới.');
      return { row: await model.replaceFile(db, id, { ...file, uploadedBy: userId }), oldUrl: current.url };
    });
  } catch (err) {
    await deleteStoredFile(file.url);
    throw err;
  }
  await cleanup(result.oldUrl);
  return result.row;
}

export async function remove(id) {
  const url = await withTransaction(async (db) => {
    const current = await model.findById(db, id, { lock: true });
    if (!current) throw notFound('Không tìm thấy ảnh.');
    const used = (await usageMap(db)).get(id);
    const name = current.type === 'video' ? 'Video' : 'Ảnh';
    if (used) throw conflict(`${name} đang được dùng ở: ${[...used].join(', ')}.`, 'media_in_use');
    await model.remove(db, id);
    return current.url;
  });
  await cleanup(url);
}

// Nạp dữ liệu ban đầu: ảnh có sẵn trong frontend/public.
export async function seedBuiltin(db, { page, url, alt, width, height, sizeBytes }) {
  return (
    (await model.findSame(db, { page, url, alt })) ??
    model.insert(db, { page, url, alt, width, height, sizeBytes, kind: 'builtin' })
  );
}
