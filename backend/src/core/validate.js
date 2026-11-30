// Kiểm dữ liệu đầu vào bằng zod; lỗi trả về theo từng trường.
import { z } from 'zod';
import { badRequest } from './errors.js';

export function parse(schema, data, message = 'Vui lòng kiểm tra lại dữ liệu.') {
  const result = schema.safeParse(data ?? {});
  if (result.success) return result.data;
  const fields = {};
  for (const issue of result.error.issues) {
    const key = issue.path.join('.') || '_';
    fields[key] ??= issue.message;
  }
  throw badRequest(message, fields);
}

export const idParam = (value) =>
  parse(z.coerce.number().int().positive().max(2147483647), value, 'Mã không hợp lệ.');

export const versionNumber = z.number({ error: 'Thiếu số phiên bản.' }).int().positive();

export const email = z
  .string({ error: 'Vui lòng nhập email.' })
  .trim()
  .toLowerCase()
  .max(254, 'Email quá dài.')
  .regex(/^[^\s@,;<>"]+@[^\s@,;<>"]+\.[^\s@,;<>"]{2,}$/, 'Email chưa đúng định dạng.');

export const requiredText = (max, label = 'thông tin này') =>
  z
    .string({ error: `Vui lòng nhập ${label}.` })
    .trim()
    .min(1, `Vui lòng nhập ${label}.`)
    .max(max, `Tối đa ${max} ký tự.`);

export const optionalText = (max) =>
  z.string({ error: 'Giá trị phải là chữ.' }).trim().max(max, `Tối đa ${max} ký tự.`).default('');

// Liên kết do người quản trị nhập: chặn javascript:, data:… để không chèn được mã vào website.
// Ký tự điều khiển bị trình duyệt lặng lẽ bỏ qua ("/<tab>/trang-la" thành "//trang-la") nên cũng chặn.
export const isSafeLink = (value) =>
  value === '' || (!/\p{Cc}/u.test(value) && /^(\/(?![/\\])|#|https?:\/\/|mailto:|tel:)/i.test(value));

export const link = (max = 500) =>
  z
    .string({ error: 'Giá trị phải là chữ.' })
    .trim()
    .max(max, `Tối đa ${max} ký tự.`)
    .refine(isSafeLink, 'Liên kết phải bắt đầu bằng /, #, http://, https://, mailto: hoặc tel:.');
