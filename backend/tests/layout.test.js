import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { browser, close, createAdmin, createUser, newApp, resetDatabase, seed } from './helpers.js';
import sharp from 'sharp';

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

const adminBlocks = async () => (await editor.get('/api/admin/pages/layout')).body.blocks;
const blockOf = async (key) => (await adminBlocks()).find((b) => b.key === key);
const save = (block, data) =>
  editor.put(`/api/admin/pages/${block.page}/blocks/${block.key}`).send({ data, version: block.version });
const shown = async () => (await browser(app).get('/api/public/pages/layout')).body.blocks;

describe('header và footer', () => {
  it('dữ liệu ban đầu đúng như website, kèm thông tin công ty dùng chung', async () => {
    const blocks = await shown();
    assert.deepEqual(
      blocks.header.nav.map((i) => i.label),
      ['Trang chủ', 'Các trụ cột', 'Đối tác', 'Về MEDI-LINK'],
    );
    assert.equal(blocks.header.nav[1].children.length, 3);
    assert.equal(blocks.brand.logo, '/images/logo-lotus.webp');
    assert.ok(blocks.footer.links.length >= 5);
    const keys = (await adminBlocks()).map((b) => `${b.page}/${b.key}`);
    assert.deepEqual(keys.sort(), ['contact/company', 'layout/brand', 'layout/footer', 'layout/header']);
  });

  it('thêm danh mục có mục con, sắp xếp, ẩn → website đổi theo', async () => {
    const block = await blockOf('header');
    const added = {
      id: 'tin-tuc',
      label: 'Tin tức',
      href: '',
      hidden: false,
      children: [
        { id: 'bao', label: 'Báo chí', description: '', href: 'https://vnexpress.net', hidden: false },
      ],
    };
    const [home, ...rest] = block.data.nav;
    const res = await save(block, { ...block.data, nav: [added, home, ...rest.map((i) => ({ ...i, hidden: true }))] });
    assert.equal(res.status, 200, JSON.stringify(res.body));
    const nav = (await shown()).header.nav;
    assert.equal(nav[0].label, 'Tin tức');
    assert.equal(nav[0].children[0].href, 'https://vnexpress.net');
    assert.equal(nav[2].hidden, true);
  });

  it('mục không có liên kết và không có mục con thì bị từ chối', async () => {
    const block = await blockOf('header');
    const empty = { id: 'trong', label: 'Trống', href: '', hidden: false, children: [] };
    const hiddenChild = {
      ...empty,
      id: 'an',
      children: [{ id: 'x', label: 'x', description: '', href: '/center', hidden: true }],
    };
    const res = await save(block, { ...block.data, nav: [empty, hiddenChild] });
    assert.equal(res.status, 400);
    assert.ok(res.body.error.fields['nav.0.href']);
    assert.ok(res.body.error.fields['nav.1.href']);
  });

  it('kiểm link và số lượng', async () => {
    const block = await blockOf('header');
    const item = (n, href = '/') => ({ id: `m-${n}`, label: `Mục ${n}`, href, hidden: false, children: [] });
    const bad = await save(block, { ...block.data, nav: [item(1, 'javascript:alert(1)')] });
    assert.ok(bad.body.error.fields['nav.0.href']);
    const many = await save(block, { ...block.data, nav: Array.from({ length: 9 }, (_, n) => item(n)) });
    assert.equal(many.status, 400);

    const footer = await blockOf('footer');
    const noLink = await save(footer, {
      ...footer.data,
      links: [{ id: 'a', label: 'A', href: '', hidden: false }],
    });
    assert.ok(noLink.body.error.fields['links.0.href']);
  });

  it('đổi logo bằng ảnh tải lên cho mục Header & Footer', async () => {
    const png = await sharp({ create: { width: 128, height: 128, channels: 4, background: '#164e70' } })
      .png()
      .toBuffer();
    const upload = await editor.post('/api/admin/media').field('page', 'layout').attach('file', png, 'logo.png');
    assert.equal(upload.status, 201, JSON.stringify(upload.body));
    const block = await blockOf('brand');
    const res = await save(block, { ...block.data, logo: upload.body.media.id, nameGold: '' });
    assert.equal(res.status, 200, JSON.stringify(res.body));
    assert.equal((await shown()).brand.logo, upload.body.media.url);
    assert.equal((await editor.delete(`/api/admin/media/${upload.body.media.id}`)).status, 409);
  });
});
