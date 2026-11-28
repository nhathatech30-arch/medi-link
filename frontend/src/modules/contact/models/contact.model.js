// M – Form liên hệ (Figma "Liên hệ", 205:2): định nghĩa trường, luật kiểm tra và hàm gửi.

export const contactSection = {
  title: 'Liên hệ với chúng tôi',
  subtitle: 'Đội ngũ MEDI-LINK luôn sẵn sàng lắng nghe và hỗ trợ bạn!',
  hint: 'Cho chúng tôi biết lĩnh vực nghiên cứu lâm sàng bạn quan tâm (nếu có).',
  submitLabel: 'Gửi',
  image: '/images/contact-visual.webp',
};

// `row` gom các trường đứng cạnh nhau (Họ + Tên).
export const contactFields = [
  { name: 'lastName', label: 'Họ', required: true, autoComplete: 'family-name', row: 'name' },
  { name: 'firstName', label: 'Tên', required: true, autoComplete: 'given-name', row: 'name' },
  { name: 'email', label: 'Email', type: 'email', required: true, autoComplete: 'email' },
  { name: 'phone', label: 'Số điện thoại (không bắt buộc)', type: 'tel', autoComplete: 'tel' },
  { name: 'message', label: 'Bạn cần hỗ trợ gì?', required: true, multiline: true },
];

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^[+\d][\d\s.-]{7,}$/;

export function validateContact(values) {
  const errors = {};
  for (const f of contactFields) {
    const v = (values[f.name] || '').trim();
    if (f.required && !v) errors[f.name] = 'Vui lòng nhập thông tin này.';
  }
  if (values.email && !errors.email && !EMAIL_RE.test(values.email.trim())) {
    errors.email = 'Email chưa đúng định dạng.';
  }
  if (values.phone && !PHONE_RE.test(values.phone.trim())) {
    errors.phone = 'Số điện thoại chưa đúng định dạng.';
  }
  return errors;
}

// Chưa có backend: giả lập gửi. Khi có API, thay bằng fetch('/api/contact', { method: 'POST', ... }).
export function submitContact(values) {
  return new Promise((resolve) => setTimeout(() => resolve({ ok: true, values }), 600));
}
