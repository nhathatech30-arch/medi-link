// M – Luật kiểm tra dữ liệu form liên hệ (dùng chung cho form trang chủ và trang Liên hệ).
//
// Mỗi trường khai báo trong model của form:
//   { name, type?: 'text' | 'email' | 'tel' | 'choice', required?, requiredMessage?, minLength?, maxLength? }
// validateContact trả về { [name]: 'thông báo lỗi' } — object rỗng nghĩa là hợp lệ.

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
// Số Việt Nam: 0xxxxxxxxx (10 số di động, 11 số cố định) hoặc +84 / 84 thay cho số 0 đầu.
const PHONE_RE = /^(?:\+?84|0)\d{9,10}$/;

export const normalizePhone = (value) => value.replace(/[\s.\-()]/g, '');

export function validateField(field, rawValue) {
  const value = (rawValue ?? '').trim();

  if (!value) {
    if (!field.required) return undefined;
    return field.requiredMessage || 'Vui lòng nhập thông tin này.';
  }

  if (field.type === 'email' && !EMAIL_RE.test(value)) {
    return 'Email chưa đúng định dạng (ví dụ: ten@congty.vn).';
  }
  if (field.type === 'tel' && !PHONE_RE.test(normalizePhone(value))) {
    return 'Số điện thoại chưa đúng (ví dụ: 0901 141 599).';
  }
  if (field.minLength && value.length < field.minLength) {
    return `Vui lòng nhập ít nhất ${field.minLength} ký tự.`;
  }
  if (field.maxLength && value.length > field.maxLength) {
    return `Tối đa ${field.maxLength} ký tự (hiện có ${value.length}).`;
  }
  return undefined;
}

export function validateContact(fields, values) {
  const errors = {};
  for (const field of fields) {
    const message = validateField(field, values[field.name]);
    if (message) errors[field.name] = message;
  }
  return errors;
}

// Dữ liệu gửi đi: bỏ khoảng trắng thừa, chuẩn hoá số điện thoại.
export function cleanContactValues(values) {
  const cleaned = Object.fromEntries(Object.entries(values).map(([k, v]) => [k, (v ?? '').trim()]));
  if (cleaned.phone) cleaned.phone = normalizePhone(cleaned.phone);
  return cleaned;
}
