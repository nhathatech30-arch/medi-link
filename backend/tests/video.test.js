import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readdir } from 'node:fs/promises';
import path from 'node:path';
import { browser, close, config, createAdmin, newApp, resetDatabase, seed } from './helpers.js';
import { detectVideo } from '../src/modules/media/services/video.service.js';

// Đầu tệp tối thiểu để nhận dạng (nội dung phía sau không quan trọng với máy chủ).
const ftyp = (major, ...others) => {
  const box = Buffer.concat([
    Buffer.alloc(4),
    Buffer.from(`ftyp${major}`),
    Buffer.alloc(4),
    ...others.map((b) => Buffer.from(b)),
  ]);
  box.writeUInt32BE(box.length, 0);
  return Buffer.concat([box, Buffer.alloc(2000, 1)]);
};
const mp4 = ftyp('isom', 'isom', 'mp41');
const webm = Buffer.concat([Buffer.from([0x1a, 0x45, 0xdf, 0xa3]), Buffer.from('....webm'), Buffer.alloc(500, 1)]);

let app;
let admin;

before(async () => {
  await resetDatabase();
  await seed();
  config.maxVideoMb = 1;
  app = newApp();
  admin = await createAdmin(app);
});
after(close);

const upload = (buffer, name = 'phim.mp4') =>
  admin.post('/api/admin/media/video').field('page', 'home').field('alt', 'Video thử').attach('file', buffer, name);
const leftovers = () => readdir(path.join(config.uploadDir, '.tmp')).catch(() => []);
const videoBlock = async () =>
  (await admin.get('/api/admin/pages/home')).body.blocks.find((b) => b.key === 'video');
const save = (block, data) =>
  admin.put('/api/admin/pages/home/blocks/video').send({ version: block.version, data });
const shown = async () => (await browser(app).get('/api/public/pages/home')).body.blocks.video;

describe('video tải lên', () => {
  it('nhận dạng theo nội dung tệp', () => {
    assert.equal(detectVideo(mp4), 'mp4');
    assert.equal(detectVideo(ftyp('mp42', 'isom')), 'mp4');
    assert.equal(detectVideo(webm), 'webm');
    assert.equal(detectVideo(ftyp('avif', 'mif1')), null);
    assert.equal(detectVideo(ftyp('qt  ', 'qt  ')), null);
    assert.equal(detectVideo(Buffer.from('<html><video></video></html>')), null);
  });

  it('nhận MP4 và WebM, phát lại được theo đoạn', async () => {
    for (const [buffer, extension] of [
      [mp4, 'mp4'],
      [webm, 'webm'],
    ]) {
      const res = await upload(buffer, 'ten-bat-ky.bin');
      assert.equal(res.status, 201, JSON.stringify(res.body));
      assert.equal(res.body.media.type, 'video');
      assert.match(res.body.media.url, new RegExp(`^/uploads/[0-9a-f]{32}\\.${extension}$`));
      const part = await browser(app).get(res.body.media.url).set('Range', 'bytes=0-9');
      assert.equal(part.status, 206);
      assert.equal(part.headers['content-type'], `video/${extension}`);
    }
    assert.deepEqual(await leftovers(), []);
  });

  it('từ chối tệp giả, tệp quá lớn, sai trang; không để lại tệp tạm', async () => {
    assert.equal((await upload(Buffer.from('khong phai video'))).status, 400);
    const big = await upload(Buffer.concat([mp4, Buffer.alloc(1024 * 1024)]));
    assert.equal(big.status, 413);
    assert.match(big.body.error.message, /1 MB/);
    const wrong = await admin.post('/api/admin/media/video').field('page', 'khac').attach('file', mp4, 'a.mp4');
    assert.equal(wrong.status, 400);
    assert.deepEqual(await leftovers(), []);
    const anonymous = await browser(app).post('/api/admin/media/video').field('page', 'home').attach('file', mp4, 'a.mp4');
    assert.equal(anonymous.status, 401);
  });

  it('gắn vào khối Video; không lẫn với ảnh; đang dùng thì không xoá được', async () => {
    const { media } = (await upload(mp4)).body;
    const block = await videoBlock();

    const asImage = await save(block, { ...block.data, image: media.id });
    assert.equal(asImage.status, 400);
    const images = (await admin.get('/api/admin/media?page=home&type=image')).body.media;
    assert.ok(images.length && images.every((m) => m.type === 'image'));
    assert.equal((await save(block, { ...block.data, src: images[0].id })).status, 400);

    const saved = await save(block, { ...block.data, src: media.id });
    assert.equal(saved.status, 200, JSON.stringify(saved.body));
    assert.equal((await shown()).src, media.url);

    const blocked = await admin.delete(`/api/admin/media/${media.id}`);
    assert.equal(blocked.status, 409);
    assert.match(blocked.body.error.message, /^Video đang được dùng/);
    assert.equal((await admin.post(`/api/admin/media/${media.id}/replace`).attach('file', mp4, 'a.png')).status, 400);

    await save(saved.body.block, { ...block.data, src: null });
    assert.equal((await shown()).src, null);
    assert.equal((await admin.delete(`/api/admin/media/${media.id}`)).status, 200);
  });

  it('dữ liệu lưu trước khi có ô video vẫn lưu được', async () => {
    const block = await videoBlock();
    const { src, ...old } = block.data;
    const res = await save(block, { ...old, title: 'Tiêu đề khác' });
    assert.equal(res.status, 200, JSON.stringify(res.body));
    assert.equal(res.body.block.data.src, null);
  });
});
