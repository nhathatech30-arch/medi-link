import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { browser, close, createAdmin, newApp, resetDatabase, seed } from './helpers.js';
import { BLOCKS } from '../src/modules/content/models/blocks.js';
import { TEXT_SCALES } from '../src/modules/content/services/fields.js';

let app;
let admin;

before(async () => {
  await resetDatabase();
  await seed();
  app = newApp();
  admin = await createAdmin(app);
});
after(close);

const blockOf = async (page, key) => (await admin.get(`/api/admin/pages/${page}`)).body.blocks.find((b) => b.key === key);
const save = (block, data) =>
  admin.put(`/api/admin/pages/${block.page}/blocks/${block.key}`).send({ data, version: block.version });
const publicBlock = async (page, key) => (await browser(app).get(`/api/public/pages/${page}`)).body.blocks[key];

describe('khai báo cỡ chữ và màu chữ', () => {
  it('mỗi ô chữ có thêm ô <tên>Style ngay sau nó; trang layout, ô chờ và báo gửi form thì không', () => {
    const hero = BLOCKS.find((b) => b.page === 'home' && b.key === 'hero');
    assert.deepEqual(Object.keys(hero.fields).slice(0, 4), ['title', 'titleStyle', 'lead', 'leadStyle']);
    assert.equal(hero.fields.titleStyle.type, 'style');

    const layout = BLOCKS.filter((b) => b.page === 'layout');
    assert.ok(layout.length > 0);
    for (const block of layout) assert.ok(!JSON.stringify(block.fields).includes('"type":"style"'), block.key);

    const form = BLOCKS.find((b) => b.page === 'contact' && b.key === 'form');
    for (const key of ['errorMessage', 'errorSummary', 'sendingLabel', 'success']) {
      assert.ok(!(`${key}Style` in form.fields), key);
    }
    assert.ok(!JSON.stringify(form.fields.success).includes('"type":"style"'));
    assert.ok(!('placeholderStyle' in form.fields.fieldText.fields.email.fields));
    assert.ok('labelStyle' in form.fields.fieldText.fields.email.fields);
    // Ô trong danh sách cũng có.
    const pillars = BLOCKS.find((b) => b.page === 'home' && b.key === 'pillars');
    assert.ok('nameStyle' in pillars.fields.items.fields);
  });
});

describe('lưu và gửi cỡ chữ, màu chữ ra website', () => {
  it('lưu được, màu viết thường, website nhận $styled đúng chữ, không lộ ô Style trong dữ liệu hiển thị', async () => {
    const block = await blockOf('home', 'hero');
    const data = {
      ...block.data,
      descriptionStyle: { size: 'lg', color: '#C2A05A' },
      titleStyle: { size: 'xl', color: '' },
    };
    const res = await save(block, data);
    assert.equal(res.status, 200, JSON.stringify(res.body));
    assert.deepEqual(res.body.block.data.descriptionStyle, { size: 'lg', color: '#c2a05a' });

    const shown = await publicBlock('home', 'hero');
    assert.ok(!('descriptionStyle' in shown) && !('titleStyle' in shown));
    const description = shown.$styled.find((s) => s.size === 'lg');
    assert.deepEqual(description, { text: shown.description, size: 'lg', color: '#c2a05a' });
    // Tiêu đề (rich): chữ là các đoạn ghép lại; chỉ gửi những gì đã chỉnh.
    const title = shown.$styled.find((s) => s.size === 'xl');
    assert.equal(title.text, shown.title.map((p) => p.text).join(''));
    assert.ok(!('color' in title));
    assert.equal(shown.$styled.length, 2);
  });

  it('ô trong danh sách và trong nhóm cũng được', async () => {
    const block = await blockOf('home', 'pillars');
    const items = block.data.items.map((item, i) => (i === 0 ? { ...item, nameStyle: { size: 'sm', color: '#ffffff' } } : item));
    assert.equal((await save(block, { ...block.data, items })).status, 200);
    const shown = await publicBlock('home', 'pillars');
    assert.deepEqual(shown.$styled, [{ text: shown.items[0].name, size: 'sm', color: '#ffffff' }]);

    const whoBlock = await blockOf('home', 'whoWeAre');
    const cta = { ...whoBlock.data.cta, labelStyle: { size: '', color: '#164e70' } };
    assert.equal((await save(whoBlock, { ...whoBlock.data, cta })).status, 200);
    const who = await publicBlock('home', 'whoWeAre');
    assert.deepEqual(who.$styled, [{ text: who.cta.label, color: '#164e70' }]);
  });

  it('đặt lại về mặc định thì website không còn $styled', async () => {
    const block = await blockOf('home', 'hero');
    const data = { ...block.data, descriptionStyle: { size: '', color: '' }, titleStyle: { size: '', color: '' } };
    assert.equal((await save(block, data)).status, 200);
    assert.ok(!('$styled' in (await publicBlock('home', 'hero'))));
  });

  it('cỡ chữ hoặc màu sai bị từ chối, nói rõ ô nào', async () => {
    const block = await blockOf('home', 'hero');
    for (const bad of [{ size: 'to-dùng', color: '' }, { size: '', color: 'đỏ' }, { size: '', color: '#12345' }]) {
      const res = await save(block, { ...block.data, descriptionStyle: bad });
      assert.equal(res.status, 400, JSON.stringify(bad));
      assert.ok(Object.keys(res.body.error.fields).some((k) => k.includes('descriptionStyle')), JSON.stringify(res.body));
    }
  });

  it('dữ liệu cũ chưa có ô Style vẫn lưu được và hiển thị bình thường', async () => {
    const block = await blockOf('about', 'quote');
    const { quoteStyle, authorStyle, ...old } = block.data;
    assert.equal((await save(block, old)).status, 200);
    const shown = await publicBlock('about', 'quote');
    assert.ok(!('$styled' in shown) && shown.quote);
  });

  it('có đủ các mức cỡ chữ khai báo', () => {
    assert.deepEqual(Object.keys(TEXT_SCALES), ['sm', 'lg', 'xl']);
  });
});

describe('ô để trống', () => {
  it('ô chữ trống có chỉnh cỡ chữ cũng không gửi $styled (không có chữ nào để áp)', async () => {
    const block = await blockOf('home', 'pillars');
    const data = { ...block.data, hint: '', hintStyle: { size: 'xl', color: '#ff0000' }, items: block.data.items.map((i) => ({ ...i, nameStyle: { size: '', color: '' } })) };
    const res = await save(block, data);
    assert.equal(res.status, 200, JSON.stringify(res.body));
    assert.ok(!('$styled' in (await publicBlock('home', 'pillars'))));
  });
});
