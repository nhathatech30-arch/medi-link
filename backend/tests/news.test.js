import { after, before, beforeEach, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { browser, close, createAdmin, newApp, pool, resetDatabase, seed } from './helpers.js';
import { BLOCKS } from '../src/modules/content/models/blocks.js';
import { MEDIA_PAGES, PAGE_IDS } from '../src/modules/content/models/pages.js';

let app;
let admin;

before(async () => {
  await resetDatabase();
  await seed();
  app = newApp();
  admin = await createAdmin(app);
});
after(close);

const adminBlocks = async () => (await admin.get('/api/admin/pages/news')).body.blocks;
const blockOf = async (key) => (await adminBlocks()).find((b) => b.key === key);
const save = (block, data) => admin.put(`/api/admin/pages/news/blocks/${block.key}`).send({ data, version: block.version });
const publicNews = async () => (await browser(app).get('/api/public/pages/news')).body;

describe('trang Tin tức trong trang quản trị', () => {
  it('là một trang riêng có đủ 5 khối chữ và không có ảnh', async () => {
    assert.ok(PAGE_IDS.includes('news'));
    assert.ok(!MEDIA_PAGES.includes('news'));
    const blocks = await adminBlocks();
    assert.deepEqual(blocks.map((b) => b.key), ['hero', 'texts', 'tabs', 'explore', 'contact']);
    assert.ok(blocks.every((b) => b.page === 'news'));
    for (const key of ['hero', 'texts', 'tabs', 'explore', 'contact']) {
      assert.ok(BLOCKS.some((b) => b.page === 'news' && b.key === key));
    }
  });

  it('có sẵn nội dung ban đầu (nạp từ seed) để người quản trị sửa tiếp, không phải nhập lại', async () => {
    const hero = await blockOf('hero');
    assert.equal(hero.data.breadcrumbCurrent, 'Tin tức');
    assert.ok(hero.data.title.includes('Tin tức'));
    const tabs = await blockOf('tabs');
    assert.deepEqual(tabs.data.items.map((t) => t.field), ['Câu chuyện', 'Sự kiện', 'Nghiên cứu đổi mới']);
    const explore = await blockOf('explore');
    assert.deepEqual(explore.data.links.map((l) => l.href), ['/ve-medi-link', '/center#dich-vu', '/doi-tac']);
  });

  it('website nhận đúng chữ đã lưu; tiêu đề có đoạn tô màu được tách thành các đoạn', async () => {
    const hero = await blockOf('hero');
    const res = await save(hero, { ...hero.data, title: '**Tin tức** và bài báo', description: 'Mô tả mới' });
    assert.equal(res.status, 200, JSON.stringify(res.body));
    const shown = (await publicNews()).blocks.hero;
    assert.deepEqual(shown.title, [{ text: 'Tin tức', accent: true }, { text: ' và bài báo' }]);
    assert.equal(shown.description, 'Mô tả mới');
    assert.ok(!('titleStyle' in shown));
  });

  it('sửa tab lọc và khối Khám phá; ẩn tab; chỉnh cỡ chữ và màu cũng dùng được', async () => {
    const tabs = await blockOf('tabs');
    const items = tabs.data.items.map((t, i) => (i === 1 ? { ...t, hidden: true } : t));
    items.push({ id: 'moi', label: 'Hợp tác', field: 'Hợp tác', hidden: false });
    assert.equal((await save(tabs, { ...tabs.data, allLabel: 'Mọi bài', items })).status, 200);
    const shownTabs = (await publicNews()).blocks.tabs;
    assert.equal(shownTabs.allLabel, 'Mọi bài');
    assert.deepEqual(shownTabs.items.map((t) => [t.id, t.hidden]), [['cau-chuyen', false], ['su-kien', true], ['nghien-cuu', false], ['moi', false]]);

    const contact = await blockOf('contact');
    const withStyle = { ...contact.data, titleStyle: { size: 'lg', color: '#164E70' } };
    assert.equal((await save(contact, withStyle)).status, 200);
    const shown = (await publicNews()).blocks.contact;
    assert.deepEqual(shown.$styled, [{ text: shown.title, size: 'lg', color: '#164e70' }]);
  });

  it('từ chối dữ liệu sai: thiếu tên tab, quá nhiều tab, liên kết nguy hiểm', async () => {
    const tabs = await blockOf('tabs');
    const noLabel = tabs.data.items.map((t, i) => (i === 0 ? { ...t, label: '' } : t));
    const bad = await save(tabs, { ...tabs.data, items: noLabel });
    assert.equal(bad.status, 400);
    assert.ok(Object.keys(bad.body.error.fields).some((k) => k.includes('label')), JSON.stringify(bad.body));

    const tooMany = Array.from({ length: 9 }, (_, i) => ({ id: `t${i}`, label: `Tab ${i}`, field: '', hidden: false }));
    assert.equal((await save(tabs, { ...tabs.data, items: tooMany })).status, 400);

    const explore = await blockOf('explore');
    const links = explore.data.links.map((l, i) => (i === 0 ? { ...l, href: 'javascript:alert(1)' } : l));
    assert.equal((await save(explore, { ...explore.data, links })).status, 400);
  });

  it('trang Tin tức không có ảnh riêng: tải ảnh gắn vào trang này bị từ chối rõ ràng, không lỗi máy chủ', async () => {
    const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR4nGP4z8DwHwAFAAH/q842iQAAAABJRU5ErkJggg==', 'base64');
    const res = await admin.post('/api/admin/media').field('page', 'news').field('alt', 'x').attach('file', png, 'a.png');
    assert.equal(res.status, 400);
  });
});

describe('nạp dữ liệu ban đầu khi triển khai', () => {
  beforeEach(async () => {
    await resetDatabase();
  });

  it('trang chưa có khối nào thì website vẫn đọc được (dùng nội dung mặc định)', async () => {
    const res = await browser(newApp()).get('/api/public/pages/news');
    assert.equal(res.status, 200);
    assert.deepEqual(res.body.blocks, {});
  });

  it('chạy seed lại chỉ thêm khối còn thiếu, không ghi đè chữ đã sửa, không thêm lại sự kiện đã xoá', async () => {
    await seed();
    const app2 = newApp();
    const client = await createAdmin(app2);
    const list = (await client.get('/api/admin/pages/news')).body.blocks;
    const hero = list.find((b) => b.key === 'hero');
    assert.equal((await client.put('/api/admin/pages/news/blocks/hero').send({ version: hero.version, data: { ...hero.data, description: 'Chữ tôi đã sửa' } })).status, 200);
    // Giả lập máy chủ cũ chưa có khối Khám phá, và admin đã xoá hết sự kiện.
    await pool.query("DELETE FROM content_blocks WHERE page = 'news' AND key = 'explore'");
    await pool.query('DELETE FROM events');

    await seed();

    const after = (await client.get('/api/admin/pages/news')).body.blocks;
    assert.equal(after.find((b) => b.key === 'hero').data.description, 'Chữ tôi đã sửa');
    assert.equal(after.find((b) => b.key === 'explore').data.links.length, 3, 'khối còn thiếu được thêm lại');
    assert.equal((await pool.query('SELECT count(*)::int AS n FROM events')).rows[0].n, 0);
  });
});
