import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { access } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import { browser, close, config, createAdmin, newApp, resetDatabase, seed } from './helpers.js';

let app;
let admin;
let png;

before(async () => {
  await resetDatabase();
  await seed();
  app = newApp();
  admin = await createAdmin(app);
  png = await sharp({ create: { width: 3000, height: 1500, channels: 3, background: '#164e70' } })
    .png()
    .toBuffer();
});
after(close);

const upload = (buffer, name = 'anh.png', fields = { page: 'home', alt: 'Ảnh thử' }) => {
  const req = admin.post('/api/admin/media');
  for (const [key, value] of Object.entries(fields)) req.field(key, value);
  return req.attach('file', buffer, name);
};
const fileOf = (url) => path.join(config.uploadDir, path.basename(url));
const exists = (url) =>
  access(fileOf(url)).then(
    () => true,
    () => false,
  );

describe('thư viện ảnh', () => {
  it('nhận ảnh, thu nhỏ và đổi sang WebP', async () => {
    const res = await upload(png);
    assert.equal(res.status, 201, JSON.stringify(res.body));
    const { url, width, height, kind } = res.body.media;
    assert.match(url, /^\/uploads\/[0-9a-f]{32}\.webp$/);
    assert.deepEqual([width, height, kind], [2400, 1200, 'upload']);
    const served = await browser(app).get(url);
    assert.equal(served.status, 200);
    assert.equal(served.headers['content-type'], 'image/webp');
    assert.equal(served.headers['x-content-type-options'], 'nosniff');
  });

  it('từ chối tệp giả ảnh, SVG, ảnh hỏng, GIF và ảnh quá 8 MB', async () => {
    const svg = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>');
    const cases = [
      [Buffer.from('<?php echo 1; ?>'), 'ma-doc.png'],
      [svg, 'hinh.svg'],
      [svg, 'gia.webp'],
      [png.subarray(0, 40), 'hong.png'],
      [Buffer.from('GIF89a\x01\x00\x01\x00'), 'a.gif'],
    ];
    for (const [buffer, name] of cases) {
      assert.equal((await upload(buffer, name)).status, 400, name);
    }
    const big = Buffer.concat([png, Buffer.alloc(8 * 1024 * 1024)]);
    assert.equal((await upload(big, 'to.png')).status, 413);
    assert.equal((await upload(png, 'a.png', { page: 'khac' })).status, 400);
    assert.equal((await admin.post('/api/admin/media').field('page', 'home')).status, 400);
  });

  it('chưa đăng nhập không tải lên được', async () => {
    const res = await browser(app).post('/api/admin/media').field('page', 'home').attach('file', png, 'a.png');
    assert.equal(res.status, 401);
  });

  it('ảnh đang được dùng thì không xoá được; gỡ ra rồi xoá được', async () => {
    const { media } = (await upload(png)).body;
    const page = await admin.get('/api/admin/pages/about');
    const quote = page.body.blocks.find((b) => b.key === 'quote');
    const saved = await admin
      .put('/api/admin/pages/about/blocks/quote')
      .send({ version: quote.version, data: { ...quote.data, portrait: media.id } });
    assert.equal(saved.status, 200, JSON.stringify(saved.body));

    const blocked = await admin.delete(`/api/admin/media/${media.id}`);
    assert.equal(blocked.status, 409);
    assert.match(blocked.body.error.message, /Trích dẫn người sáng lập/);
    const listed = (await admin.get('/api/admin/media?page=home')).body.media.find((m) => m.id === media.id);
    assert.equal(listed.usage.length, 1);

    await admin
      .put('/api/admin/pages/about/blocks/quote')
      .send({ version: saved.body.block.version, data: { ...quote.data, portrait: null } });
    assert.equal((await admin.delete(`/api/admin/media/${media.id}`)).status, 200);
    assert.equal(await exists(media.url), false);
  });

  it('logo đối tác đang dùng không xoá được', async () => {
    const { partners } = (await admin.get('/api/admin/partners')).body;
    const res = await admin.delete(`/api/admin/media/${partners[0].logoId}`);
    assert.equal(res.status, 409);
  });

  it('sửa mô tả và thay tệp: nơi đang dùng đổi theo, tệp cũ bị xoá', async () => {
    const { media } = (await upload(png)).body;
    const page = await admin.get('/api/admin/pages/home');
    const hero = page.body.blocks.find((b) => b.key === 'hero');
    await admin
      .put('/api/admin/pages/home/blocks/hero')
      .send({ version: hero.version, data: { ...hero.data, image: media.id } });
    await admin.patch(`/api/admin/media/${media.id}`).send({ alt: 'Mô tả mới' });
    const small = await sharp(png).resize(200).jpeg().toBuffer();
    const replaced = await admin.post(`/api/admin/media/${media.id}/replace`).attach('file', small, 'b.jpg');
    assert.equal(replaced.status, 200);
    assert.notEqual(replaced.body.media.url, media.url);
    const shown = (await browser(app).get('/api/public/pages/home')).body.blocks.hero.image;
    assert.deepEqual(shown, {
      src: replaced.body.media.url,
      alt: 'Mô tả mới',
      width: replaced.body.media.width,
      height: replaced.body.media.height,
    });
    assert.equal(await exists(media.url), false);
    assert.equal(await exists(replaced.body.media.url), true);
  });

  it('ảnh có sẵn được đưa vào thư viện đúng trang', async () => {
    const { media } = (await admin.get('/api/admin/media?page=partners')).body;
    assert.ok(media.some((m) => m.kind === 'builtin' && m.url === '/images/partners/dda-viet-nam.webp'));
    assert.ok(media.every((m) => m.page === 'partners'));
  });
});
