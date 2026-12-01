import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { browser, close, createAdmin, createUser, newApp, pool, resetDatabase, seed } from './helpers.js';
import { richToParts, youtubeId } from '../src/modules/content/services/fields.js';
import { PROVINCES } from '../src/modules/partners/models/provinces.js';
import { readFile } from 'node:fs/promises';

let app;
let editor;

before(async () => {
  await resetDatabase();
  await seed();
  app = newApp();
  const admin = await createAdmin(app);
  editor = await createUser(app, admin, 'editor@example.com');
});
after(close);

const blockOf = async (page, key) => {
  const res = await editor.get(`/api/admin/pages/${page}`);
  return res.body.blocks.find((b) => b.key === key);
};
const save = (block, data, version = block.version) =>
  editor.put(`/api/admin/pages/${block.page}/blocks/${block.key}`).send({ data, version });
const publicBlock = async (page, key) => (await browser(app).get(`/api/public/pages/${page}`)).body.blocks[key];

describe('định dạng', () => {
  it('đổi **chữ** thành đoạn tô màu, | tách đoạn', () => {
    assert.deepEqual(richToParts('**A** – b |c'), [{ text: 'A', accent: true }, { text: ' – b ' }, { text: 'c' }]);
  });

  it('đọc được các dạng link YouTube, từ chối link khác', () => {
    for (const value of [
      'dQw4w9WgXcQ',
      'https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=3',
      'https://youtu.be/dQw4w9WgXcQ',
      'youtube.com/shorts/dQw4w9WgXcQ',
    ]) {
      assert.equal(youtubeId(value), 'dQw4w9WgXcQ', value);
    }
    assert.equal(youtubeId('https://evil.example/watch?v=dQw4w9WgXcQ'), null);
  });

  it('danh sách 34 tỉnh khớp bản đồ SVG', async () => {
    const svg = await readFile(
      new URL('../../frontend/src/modules/partners/assets/vietnam-map.svg', import.meta.url),
      'utf8',
    );
    const decoded = [...svg.matchAll(/ id="([^"]*)"/g)].map(([, raw]) => {
      const bytes = [];
      raw.replace(/&#(\d+);|([\s\S])/g, (_, n, ch) => {
        bytes.push(...(n ? [Number(n)] : Buffer.from(ch)));
        return '';
      });
      return Buffer.from(bytes).toString('utf8');
    });
    const inMap = decoded.filter((id) => id.startsWith('Tỉnh · ')).map((id) => id.slice('Tỉnh · '.length));
    assert.equal(PROVINCES.length, 34);
    assert.deepEqual([...inMap].sort(), [...PROVINCES].sort());
  });
});

describe('nội dung theo trang', () => {
  it('API công khai trả đúng hình dạng website cần', async () => {
    const res = await browser(app).get('/api/public/pages/home');
    assert.equal(res.status, 200);
    assert.deepEqual(res.body.blocks.hero.title[1], { text: 'thử nghiệm', accent: true });
    assert.equal(res.body.blocks.hero.image.src, '/images/photo-lab.webp');
    assert.equal(res.body.events.length, 2);
    assert.equal((await browser(app).get('/api/public/pages/khong-co')).status, 404);
  });

  it('Hub – Spoke có trên menu cả hai trang, chỉ một bản dữ liệu', async () => {
    const onHome = await blockOf('home', 'hubSpoke');
    assert.equal(onHome.page, 'about');
    assert.equal(onHome.shared, true);
  });

  it('lưu thì website đổi theo và tăng phiên bản', async () => {
    const block = await blockOf('home', 'hero');
    const res = await save(block, { ...block.data, lead: 'Câu dẫn mới', title: 'Tiêu đề **mới**' });
    assert.equal(res.status, 200, JSON.stringify(res.body));
    assert.equal(res.body.block.version, block.version + 1);
    assert.equal(res.body.block.updatedBy, 'Người Dùng');
    const shown = await publicBlock('home', 'hero');
    assert.equal(shown.lead, 'Câu dẫn mới');
    assert.deepEqual(shown.title, [{ text: 'Tiêu đề ' }, { text: 'mới', accent: true }]);
  });

  it('hai người sửa cùng bản: người sau bị báo xung đột, không ghi đè', async () => {
    const block = await blockOf('about', 'quote');
    const [a, b] = await Promise.all([
      save(block, { ...block.data, author: 'Người A' }),
      save(block, { ...block.data, author: 'Người B' }),
    ]);
    assert.deepEqual([a.status, b.status].sort(), [200, 409]);
    const loser = a.status === 409 ? a : b;
    assert.equal(loser.body.error.code, 'stale_version');
    assert.equal((await save(block, block.data)).status, 409);
  });

  it('kiểm dữ liệu: bỏ trống, link nguy hiểm, YouTube sai, ảnh không tồn tại', async () => {
    const hero = await blockOf('home', 'hero');
    const empty = await save(hero, { ...hero.data, lead: '   ' });
    assert.equal(empty.status, 400);
    assert.ok(empty.body.error.fields.lead);

    const about = await blockOf('home', 'whoWeAre');
    for (const href of ['javascript:alert(1)', 'data:text/html,x', '//evil.example', '/\\evil.example', '/\t/evil.example']) {
      const res = await save(about, { ...about.data, cta: { label: 'x', href } });
      assert.equal(res.status, 400, href);
      assert.ok(res.body.error.fields['cta.href']);
    }

    const video = await blockOf('home', 'video');
    assert.equal((await save(video, { ...video.data, youtubeId: 'https://vimeo.com/1' })).status, 400);
    assert.equal((await save(hero, { ...hero.data, image: 999999 })).status, 400);
    assert.equal((await save(hero, { ...hero.data, image: null })).status, 400);
    assert.equal((await blockOf('home', 'hero')).version, hero.version);
  });

  it('email công ty phải đúng định dạng', async () => {
    const block = await blockOf('contact', 'company');
    const res = await save(block, { ...block.data, email: 'a@b.vn, c@d.vn' });
    assert.equal(res.status, 400);
    assert.ok(res.body.error.fields.email);
  });

  it('trường lạ bị bỏ đi', async () => {
    const block = await blockOf('contact', 'intro');
    const res = await save(block, { ...block.data, script: '<b>x</b>' });
    assert.equal(res.status, 200);
    assert.equal('script' in res.body.block.data, false);
  });

  it('danh sách cố định không thêm bớt được; danh sách dịch vụ thì được', async () => {
    const pillars = await blockOf('home', 'pillars');
    const reversed = await save(pillars, { ...pillars.data, items: [...pillars.data.items].reverse() });
    assert.equal(reversed.status, 400);

    const services = await blockOf('center', 'services');
    const [first, second] = services.data.items;
    const res = await save(services, { ...services.data, items: [second, { ...first, id: 'moi-1' }] });
    assert.equal(res.status, 200, JSON.stringify(res.body));
    assert.equal((await publicBlock('center', 'services')).items.length, 2);
    const duplicated = await save(res.body.block, { ...services.data, items: [first, first] });
    assert.equal(duplicated.status, 400);
  });

  it('xem lịch sử và khôi phục bản cũ', async () => {
    const block = await blockOf('contact', 'company');
    const changed = await save(block, { ...block.data, phone: '0999 999 999' });
    const list = await editor.get('/api/admin/pages/contact/blocks/company/revisions');
    assert.equal(list.body.revisions[0].data.phone, block.data.phone);

    const stale = await editor
      .post(`/api/admin/pages/contact/blocks/company/revisions/${list.body.revisions[0].id}/restore`)
      .send({ version: block.version });
    assert.equal(stale.status, 409);

    const restored = await editor
      .post(`/api/admin/pages/contact/blocks/company/revisions/${list.body.revisions[0].id}/restore`)
      .send({ version: changed.body.block.version });
    assert.equal(restored.status, 200);
    assert.equal(restored.body.block.data.phone, block.data.phone);
    assert.equal(restored.body.block.version, block.version + 2);
  });

  it('chạy seed lại không ghi đè nội dung đã sửa', async () => {
    const before = await blockOf('home', 'hero');
    const summary = await seed();
    assert.deepEqual(summary, { blocks: 0, events: 0, partners: 0 });
    assert.deepEqual((await blockOf('home', 'hero')).data, before.data);
    const { rows } = await pool.query('SELECT count(*)::int AS n FROM media');
    await seed();
    assert.equal((await pool.query('SELECT count(*)::int AS n FROM media')).rows[0].n, rows[0].n);
  });
});
