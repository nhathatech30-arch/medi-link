// Phần nạp dữ liệu, dùng chung cho lệnh seed và bộ test.
import { withTransaction } from '../core/db.js';
import { seedBlock } from '../modules/content/services/content.service.js';
import { seedEvent } from '../modules/events/services/events.service.js';
import { seedPartner } from '../modules/partners/services/partners.service.js';
import { seedBuiltin } from '../modules/media/services/media.service.js';
import { eventSchema } from '../modules/events/controllers/events.controller.js';
import { partnerSchema } from '../modules/partners/controllers/partners.controller.js';
import { parse } from '../core/validate.js';

export async function runSeed({ readSeed, inspectImage = async () => ({}) }) {
  const [media, blocks, events, partners] = await Promise.all(
    ['media', 'content', 'events', 'partners'].map(readSeed),
  );
  const files = new Map();
  for (const m of media) if (!files.has(m.url)) files.set(m.url, await inspectImage(m.url));

  return withTransaction(async (db) => {
    await db.query("SELECT pg_advisory_xact_lock(hashtext('medilink:seed'))");
    // Danh sách (sự kiện, đối tác) chỉ nạp một lần: người quản trị xoá rồi thì không tự thêm lại.
    const firstTime = async (key) =>
      (
        await db.query("INSERT INTO settings (key, value) VALUES ($1, 'true') ON CONFLICT DO NOTHING", [
          `seed.${key}`,
        ])
      ).rowCount === 1;

    const ids = new Map();
    const idOf = async (ref) => {
      if (!ids.has(ref)) {
        const m = media.find((x) => x.ref === ref);
        if (!m) throw new Error(`Thiếu ảnh ${ref} trong seeds/media.json`);
        const row = await seedBuiltin(db, { ...m, ...files.get(m.url) });
        ids.set(ref, row.id);
      }
      return ids.get(ref);
    };
    // Thay { "$media": "m1" } bằng mã ảnh trong cơ sở dữ liệu.
    const resolve = async (value) => {
      if (Array.isArray(value)) {
        const out = [];
        for (const item of value) out.push(await resolve(item));
        return out;
      }
      if (value && typeof value === 'object') {
        if (value.$media) return idOf(value.$media);
        const out = {};
        for (const [key, item] of Object.entries(value)) out[key] = await resolve(item);
        return out;
      }
      return value;
    };

    const summary = { blocks: 0, events: 0, partners: 0 };

    // Lần đầu: đưa mọi ảnh đang dùng vào thư viện, gắn đúng trang.
    if (await firstTime('media')) for (const m of media) await idOf(m.ref);

    for (const block of blocks) {
      const existing = await db.query('SELECT 1 FROM content_blocks WHERE page = $1 AND key = $2', [
        block.page,
        block.key,
      ]);
      if (existing.rowCount) continue;
      if (await seedBlock(db, { ...block, data: await resolve(block.data) })) summary.blocks += 1;
    }

    if (await firstTime('events')) {
      for (const event of events) {
        await seedEvent(db, parse(eventSchema, await resolve(event)));
        summary.events += 1;
      }
    }
    if (await firstTime('partners')) {
      for (const { slug, ...partner } of partners) {
        await seedPartner(db, { slug, ...parse(partnerSchema, await resolve(partner)) });
        summary.partners += 1;
      }
    }
    return summary;
  });
}
