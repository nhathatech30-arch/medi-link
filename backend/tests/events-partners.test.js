import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { browser, close, createAdmin, newApp, resetDatabase, seed } from './helpers.js';

let app;
let admin;

before(async () => {
  await resetDatabase();
  await seed();
  app = newApp();
  admin = await createAdmin(app);
});
after(close);

const publicPage = async (page) => (await browser(app).get(`/api/public/pages/${page}`)).body;
const titles = async (page) => (await publicPage(page)).events.map((e) => e.title);

describe('sự kiện', () => {
  const event = (title, extra) => ({
    meta: '2026 · Ung thư',
    title,
    excerpt: 'Mô tả',
    href: '',
    imageId: null,
    hidden: false,
    placements: ['home'],
    ...extra,
  });

  it('mỗi trang có danh sách và thứ tự riêng', async () => {
    const created = await admin.post('/api/admin/events').send(event('Chỉ trang chủ'));
    assert.equal(created.status, 201, JSON.stringify(created.body));
    assert.equal((await titles('home')).at(-1), 'Chỉ trang chủ');
    assert.equal((await titles('about')).includes('Chỉ trang chủ'), false);

    const all = (await admin.get('/api/admin/events')).body.events;
    const onHome = all.filter((e) => e.placements.home).map((e) => e.id);
    const aboutBefore = (await publicPage('about')).events.map((e) => e.id);
    const reordered = [...onHome].reverse();
    assert.equal((await admin.put('/api/admin/events/order').send({ page: 'home', ids: reordered })).status, 200);
    assert.deepEqual(
      (await publicPage('home')).events.map((e) => e.id),
      reordered,
    );
    assert.deepEqual(
      (await publicPage('about')).events.map((e) => e.id),
      aboutBefore,
    );
    const stale = await admin.put('/api/admin/events/order').send({ page: 'home', ids: reordered.slice(1) });
    assert.equal(stale.status, 400);
  });

  it('ẩn thì không hiện trên website; sửa bản cũ bị báo xung đột; xoá được', async () => {
    const { event: created } = (await admin.post('/api/admin/events').send(event('Sẽ ẩn'))).body;
    const update = (version) =>
      admin.put(`/api/admin/events/${created.id}`).send({ ...event('Sẽ ẩn', { hidden: true }), version });
    assert.equal((await update(created.version)).status, 200);
    assert.equal((await titles('home')).includes('Sẽ ẩn'), false);
    assert.equal((await update(created.version)).status, 409);
    assert.equal((await admin.delete(`/api/admin/events/${created.id}`)).status, 200);
    assert.equal((await admin.delete(`/api/admin/events/${created.id}`)).status, 404);
  });

  it('kiểm dữ liệu', async () => {
    for (const bad of [{ title: '' }, { href: 'javascript:alert(1)' }, { placements: ['center'] }, { imageId: 99999 }]) {
      const res = await admin.post('/api/admin/events').send({ ...event('x'), ...bad });
      assert.equal(res.status, 400, JSON.stringify(bad));
    }
  });
});

describe('đối tác', () => {
  const partner = (extra) => ({
    name: 'Bệnh viện Thử Nghiệm',
    region: 'nam',
    province: 'Cần Thơ',
    type: 'spoke',
    category: 'hospital',
    legendId: 'mien-nam',
    ...extra,
  });

  it('thêm đối tác ở tỉnh mới, mã không trùng', async () => {
    const a = await admin.post('/api/admin/partners').send(partner());
    const b = await admin.post('/api/admin/partners').send(partner());
    assert.equal(a.status, 201, JSON.stringify(a.body));
    assert.equal(a.body.partner.slug, 'benh-vien-thu-nghiem');
    assert.equal(b.body.partner.slug, 'benh-vien-thu-nghiem-2');
    const shown = (await publicPage('partners')).partners;
    assert.equal(shown.at(-1).province, 'Cần Thơ');
    assert.equal(shown.at(-1).detailUrl, null);
  });

  it('chỉ nhận tỉnh trong bản đồ, nhóm và chú giải đang có', async () => {
    for (const bad of [{ province: 'Bình Dương' }, { category: 'all' }, { category: 'la' }, { legendId: 'la' }]) {
      const res = await admin.post('/api/admin/partners').send(partner(bad));
      assert.equal(res.status, 400, JSON.stringify(bad));
    }
  });

  it('ẩn và sắp xếp', async () => {
    const { partners } = (await admin.get('/api/admin/partners')).body;
    const [first] = partners;
    const res = await admin.put(`/api/admin/partners/${first.id}`).send({ ...first, hidden: true });
    assert.equal(res.status, 200, JSON.stringify(res.body));
    assert.equal((await publicPage('partners')).partners.some((p) => p.slug === first.slug), false);
    assert.equal((await admin.put(`/api/admin/partners/${first.id}`).send(first)).status, 409);

    const ids = partners.map((p) => p.id).reverse();
    assert.equal((await admin.put('/api/admin/partners/order').send({ ids })).status, 200);
    assert.deepEqual(
      (await admin.get('/api/admin/partners')).body.partners.map((p) => p.id),
      ids,
    );
  });

  it('không xoá được chú giải, nhóm đang có đối tác; nhóm bắt buộc phải còn', async () => {
    const blocks = (await admin.get('/api/admin/pages/partners')).body.blocks;
    const get = (key) => blocks.find((b) => b.key === key);
    const save = (key, items) =>
      admin.put(`/api/admin/pages/partners/blocks/${key}`).send({ version: get(key).version, data: { items } });

    const legend = await save(
      'legend',
      get('legend').data.items.filter((i) => i.id !== 'mien-trung'),
    );
    assert.equal(legend.status, 400);
    assert.match(legend.body.error.message, /đang có đối tác/);
    const used = await save(
      'categories',
      get('categories').data.items.filter((i) => i.id !== 'hospital'),
    );
    assert.equal(used.status, 400);
    const required = await save(
      'categories',
      get('categories').data.items.filter((i) => i.id !== 'all'),
    );
    assert.equal(required.status, 400);
    const unused = await save(
      'categories',
      get('categories').data.items.filter((i) => i.id !== 'organization'),
    );
    assert.equal(unused.status, 200, JSON.stringify(unused.body));
  });

  it('mỗi tỉnh chỉ một vị trí ghim', async () => {
    const map = (await admin.get('/api/admin/pages/partners')).body.blocks.find((b) => b.key === 'map');
    const [first] = map.data.pins;
    const res = await admin
      .put('/api/admin/pages/partners/blocks/map')
      .send({ version: map.version, data: { ...map.data, pins: [first, { ...first, id: 'khac' }] } });
    assert.equal(res.status, 400);
  });
});
