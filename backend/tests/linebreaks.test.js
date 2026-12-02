import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { browser, close, createAdmin, newApp, resetDatabase, seed } from './helpers.js';
import { toLines } from '../src/core/text.js';

let app;
let admin;

before(async () => {
  await resetDatabase();
  await seed();
  app = newApp();
  admin = await createAdmin(app);
});
after(close);

describe('xuống dòng trong ô nhiều dòng', () => {
  it('dấu | và Enter là xuống dòng, dòng trống tách đoạn, bỏ khoảng trắng thừa', () => {
    assert.equal(toLines('cứu.| 2. Khoa học'), 'cứu.\n2. Khoa học');
    assert.equal(toLines('1. A  |  2. B|3. C'), '1. A\n2. B\n3. C');
    assert.equal(toLines('Dòng 1\r\nDòng 2\n\nĐoạn 2'), 'Dòng 1\nDòng 2\n\nĐoạn 2');
    assert.equal(toLines('A\n\n\n\nB'), 'A\n\nB');
    assert.equal(toLines('  | A |  '), 'A');
    assert.equal(toLines('không có gì đặc biệt'), 'không có gì đặc biệt');
  });

  it('website nhận dòng đã tách, trang quản trị vẫn thấy nguyên văn người nhập', async () => {
    const list = await admin.get('/api/admin/pages/home');
    const block = list.body.blocks.find((b) => b.key === 'whoWeAre');
    const raw = '1. Con người| 2. Khoa học\n\n3. Bền vững';
    const res = await admin
      .put('/api/admin/pages/home/blocks/whoWeAre')
      .send({ version: block.version, data: { ...block.data, description: raw } });
    assert.equal(res.status, 200);
    const shown = (await browser(app).get('/api/public/pages/home')).body.blocks.whoWeAre;
    assert.equal(shown.description, '1. Con người\n2. Khoa học\n\n3. Bền vững');
    const again = (await admin.get('/api/admin/pages/home')).body.blocks.find((b) => b.key === 'whoWeAre');
    assert.equal(again.data.description, raw);
    // Ô một dòng không bị đổi.
    assert.equal(shown.title, block.data.title);
  });

  it('mô tả sự kiện cũng xuống dòng', async () => {
    const res = await admin.post('/api/admin/events').send({
      meta: '2026',
      title: 'Sự kiện thử',
      excerpt: 'Dòng một| dòng hai',
      href: '',
      imageId: null,
      hidden: false,
      placements: ['home'],
    });
    assert.equal(res.status, 201, JSON.stringify(res.body));
    const shown = (await browser(app).get('/api/public/pages/home')).body.events.find((e) => e.title === 'Sự kiện thử');
    assert.equal(shown.excerpt, 'Dòng một\ndòng hai');
    const adminView = (await admin.get('/api/admin/events')).body.events.find((e) => e.title === 'Sự kiện thử');
    assert.equal(adminView.excerpt, 'Dòng một| dòng hai');
  });
});
