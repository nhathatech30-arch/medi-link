import { after, before, beforeEach, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  browser,
  close,
  config,
  createAdmin,
  drain,
  mail,
  newApp,
  pool,
  resetDatabase,
  seed,
} from './helpers.js';

let app;
let admin;

before(async () => {
  await resetDatabase();
  await seed();
  app = newApp();
  admin = await createAdmin(app);
});
beforeEach(async () => {
  await drain();
  await pool.query('DELETE FROM contact_requests');
  mail.outbox.length = 0;
  mail.fail = false;
});
after(close);

const valid = {
  source: 'contact-page',
  lastName: 'Nguyễn',
  firstName: 'An',
  email: 'an@example.com',
  phone: '0901 141 599',
  topic: 'smo',
  message: 'Chúng tôi cần hỗ trợ triển khai nghiên cứu.',
};
const submit = async (body, target = app) => {
  const res = await browser(target).post('/api/contact').send(body);
  await drain();
  return res;
};
const list = async (query = '') => (await admin.get(`/api/admin/contacts${query}`)).body;

describe('form liên hệ', () => {
  it('lưu yêu cầu và gửi email về địa chỉ công ty khi chưa đặt người nhận', async () => {
    const res = await submit(valid);
    assert.equal(res.status, 201);
    assert.deepEqual(res.body, { ok: true });
    const [request] = (await list()).requests;
    assert.equal(request.phone, '0901141599');
    assert.equal(request.topicLabel, 'Dịch vụ SMO');
    assert.equal(request.emailStatus, 'sent');
    assert.deepEqual(mail.outbox[0].to, ['Info@medilinkvn.com']);
    assert.equal(mail.outbox[0].replyTo.address, 'an@example.com');
  });

  it('form trang chủ không cần chủ đề', async () => {
    const { topic, ...rest } = valid;
    assert.equal((await submit({ ...rest, source: 'home' })).status, 201);
    assert.equal((await submit(rest)).status, 400);
  });

  it('máy chủ kiểm lại dữ liệu', async () => {
    const bad = [
      { lastName: '' },
      { email: 'khong-phai-email' },
      { email: 'a@b.vn, c@d.vn' },
      { phone: '123' },
      { message: 'ngắn' },
      { message: 'x'.repeat(2001) },
      { topic: 'khong-co' },
      { source: 'la' },
    ];
    for (const change of bad) {
      assert.equal((await submit({ ...valid, ...change })).status, 400, JSON.stringify(change).slice(0, 60));
    }
    assert.equal((await list()).total, 0);
  });

  it('bẫy bot: trả lời thành công nhưng không lưu, không gửi', async () => {
    assert.equal((await submit({ ...valid, website: 'http://spam.example' })).status, 201);
    assert.equal((await list()).total, 0);
    assert.equal(mail.outbox.length, 0);
  });

  it('email lỗi: yêu cầu vẫn được lưu, đánh dấu để gửi lại', async () => {
    mail.fail = true;
    assert.equal((await submit(valid)).status, 201);
    let data = await list('?emailStatus=unsent');
    assert.equal(data.total, 1);
    assert.equal(data.counts.unsent, 1);
    assert.equal(data.requests[0].emailStatus, 'failed');
    assert.match(data.requests[0].emailError, /giả lập/);

    mail.fail = false;
    const res = await admin.post(`/api/admin/contacts/${data.requests[0].id}/resend`);
    assert.equal(res.body.request.emailStatus, 'sent');
    assert.equal(mail.outbox.length, 1);
    data = await list('?emailStatus=unsent');
    assert.equal(data.total, 0);
  });

  it('đặt email nhận thông báo', async () => {
    assert.equal((await admin.put('/api/admin/contacts/settings').send({ emails: ['sai'] })).status, 400);
    const saved = await admin.put('/api/admin/contacts/settings').send({ emails: ['nhan@example.com'] });
    assert.deepEqual(saved.body.emails, ['nhan@example.com']);
    await submit(valid);
    assert.deepEqual(mail.outbox[0].to, ['nhan@example.com']);
  });

  it('lọc, đánh dấu đã xử lý, ghi chú, xoá', async () => {
    await submit(valid);
    await submit({ ...valid, firstName: 'Bình', email: 'binh_100%@example.com' });
    assert.equal((await list('?q=binh_100%25')).total, 1);
    assert.equal((await list('?q=%25%25')).total, 0);
    const [first] = (await list()).requests;
    const done = await admin.patch(`/api/admin/contacts/${first.id}`).send({ status: 'done', note: 'Đã gọi' });
    assert.equal(done.body.request.handledBy, 'Quản Trị');
    const noteOnly = await admin.patch(`/api/admin/contacts/${first.id}`).send({ note: 'Gọi lại' });
    assert.equal(noteOnly.body.request.status, 'done');
    assert.equal(noteOnly.body.request.handledBy, 'Quản Trị');
    assert.equal((await list('?status=new')).total, 1);
    assert.equal((await list('?status=done')).total, 1);
    assert.equal((await admin.delete(`/api/admin/contacts/${first.id}`)).status, 200);
    assert.equal((await list()).total, 1);
  });

  it('chưa đăng nhập không xem được yêu cầu', async () => {
    assert.equal((await browser(app).get('/api/admin/contacts')).status, 401);
  });

  it('giới hạn số lần gửi', async () => {
    const before = config.limits.contact;
    config.limits.contact = 2;
    const limited = newApp();
    config.limits.contact = before;
    assert.equal((await submit(valid, limited)).status, 201);
    assert.equal((await submit(valid, limited)).status, 201);
    assert.equal((await submit(valid, limited)).status, 429);
  });
});
