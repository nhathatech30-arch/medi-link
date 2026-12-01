// Luật kiểm tra giống frontend/src/modules/contact/models/contact.validation.js (máy chủ kiểm lại).
import { z } from 'zod';

const EMAIL_RE = /^[^\s@,;<>"]+@[^\s@,;<>"]+\.[^\s@,;<>"]{2,}$/;
const PHONE_RE = /^(?:\+?84|0)\d{9,10}$/;

export const normalizePhone = (value) => value.replace(/[\s.\-()]/g, '');

const text = (max, requiredMessage) =>
  z.string({ error: requiredMessage }).trim().min(1, requiredMessage).max(max, `Tối đa ${max} ký tự.`);

export const contactSchema = z
  .object({
    source: z.enum(['home', 'contact-page'], { error: 'Không rõ form gửi.' }),
    lastName: text(50, 'Vui lòng nhập họ.'),
    firstName: text(50, 'Vui lòng nhập tên.'),
    email: text(254, 'Vui lòng nhập email.').regex(EMAIL_RE, 'Email chưa đúng định dạng.'),
    phone: z
      .string()
      .trim()
      .max(30, 'Số điện thoại chưa đúng.')
      .transform(normalizePhone)
      .refine((v) => !v || PHONE_RE.test(v), 'Số điện thoại chưa đúng.')
      .default(''),
    topic: z.string().trim().max(60).default(''),
    message: text(2000, 'Vui lòng nhập nội dung cần hỗ trợ.').min(10, 'Vui lòng nhập ít nhất 10 ký tự.'),
  })
  .superRefine((value, ctx) => {
    if (value.source === 'contact-page' && !value.topic) {
      ctx.addIssue({ code: 'custom', path: ['topic'], message: 'Vui lòng chọn lĩnh vực bạn quan tâm.' });
    }
  });
