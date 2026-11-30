// Yêu cầu từ khách: lưu trước, gửi email báo sau. Email lỗi thì yêu cầu vẫn còn, đánh dấu để gửi lại.
import { config } from '../../../core/config.js';
import { pool } from '../../../core/db.js';
import { badRequest, conflict, notFound } from '../../../core/errors.js';
import { runInBackground } from '../../../core/background.js';
import { sendMail } from '../../../core/mailer.js';
import { email as emailSchema } from '../../../core/validate.js';
import { getBlockData, registerBlockValidator } from '../../content/services/content.service.js';
import { namesByIds } from '../../users/services/accounts.service.js';
import * as model from '../models/contact.model.js';

const SETTING = 'contact.notify';
const PAGE_SIZE = 20;

// Email công ty còn là nơi nhận thông báo mặc định nên phải đúng định dạng.
registerBlockValidator('contact', 'company', (db, data) => {
  if (!emailSchema.safeParse(data.email).success) {
    throw badRequest('Vui lòng kiểm tra lại các ô được báo lỗi.', { email: 'Email chưa đúng định dạng.' });
  }
});

// Người nhận thông báo: danh sách đã đặt; chưa đặt thì dùng email công ty ở trang Liên hệ.
export async function getNotifySettings() {
  const [saved, company] = await Promise.all([model.getSetting(pool, SETTING), getBlockData('contact', 'company')]);
  return { emails: saved?.emails ?? [], fallbackEmail: company?.email ?? '' };
}

export async function setNotifyEmails(emails) {
  await model.setSetting(pool, SETTING, { emails });
  return getNotifySettings();
}

function composeMail(r) {
  const name = `${r.last_name} ${r.first_name}`;
  return {
    subject: `[Website] Yêu cầu liên hệ mới từ ${name}`,
    replyTo: { name, address: r.email },
    text: [
      'Có yêu cầu mới gửi từ website MEDI-LINK.',
      '',
      `Họ tên: ${name}`,
      `Email: ${r.email}`,
      `Điện thoại: ${r.phone || '(không để lại)'}`,
      ...(r.topic_label ? [`Quan tâm: ${r.topic_label}`] : []),
      `Gửi từ: ${r.source === 'home' ? 'Form trang chủ' : 'Trang Liên hệ'}`,
      `Thời gian: ${r.created_at.toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' })}`,
      '',
      'Nội dung:',
      r.message,
      '',
      `Xem và đánh dấu đã xử lý: ${config.appUrl}/quan-tri/trang/contact`,
    ].join('\n'),
  };
}

// Trả về dòng sau khi gửi; null nếu đang có lượt gửi khác.
export async function sendNotification(id) {
  const request = await model.claimEmail(pool, id);
  if (!request) return null;
  let failure = null;
  try {
    const { emails, fallbackEmail } = await getNotifySettings();
    const to = emails.length ? emails : [fallbackEmail].filter(Boolean);
    if (!to.length) throw new Error('Chưa đặt email nhận thông báo.');
    await sendMail({ to, ...composeMail(request) });
  } catch (err) {
    failure = String(err.message || err.code || 'Lỗi gửi email').slice(0, 300);
    console.error('[contact] Gửi email thất bại cho yêu cầu', id, '-', failure);
  }
  return model.finishEmail(pool, id, failure);
}

export async function submit(input) {
  let topicLabel = '';
  if (input.topic) {
    const topics = await getBlockData('contact', 'topics');
    const found = topics?.items.find((t) => t.id === input.topic);
    // Chưa nạp dữ liệu chủ đề thì vẫn nhận yêu cầu, ghi mã chủ đề.
    if (topics && !found) throw badRequest('Vui lòng chọn lại lĩnh vực.', { topic: 'Chủ đề không còn nữa.' });
    topicLabel = found?.label ?? input.topic;
  }
  const request = await model.insert(pool, { ...input, topicLabel });
  runInBackground('email liên hệ', () => sendNotification(request.id));
  return request;
}

const withNames = async (rows) => ({ rows, names: await namesByIds(rows.map((r) => r.handled_by)) });

export async function listRequests({ page, ...filter }) {
  const [{ rows, total }, counts] = await Promise.all([
    model.list(pool, { ...filter, limit: PAGE_SIZE, offset: (page - 1) * PAGE_SIZE }),
    model.counts(pool),
  ]);
  return { ...(await withNames(rows)), total, counts, pageSize: PAGE_SIZE };
}

export async function updateRequest(id, changes, userId) {
  const row = await model.update(pool, id, { ...changes, userId });
  if (!row) throw notFound('Không tìm thấy yêu cầu.');
  return withNames([row]);
}

export async function resend(id) {
  if (!(await model.findById(pool, id))) throw notFound('Không tìm thấy yêu cầu.');
  const row = await sendNotification(id);
  if (!row) throw conflict('Email của yêu cầu này đang được gửi, hãy đợi một chút.', 'sending');
  return withNames([row]);
}

export async function removeRequest(id) {
  if (!(await model.remove(pool, id))) throw notFound('Không tìm thấy yêu cầu.');
}
