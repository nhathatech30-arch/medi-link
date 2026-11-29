// M – Form liên hệ ở cuối trang chủ (Figma "Liên hệ", 205:2): nội dung + định nghĩa trường.
// Luật kiểm tra: contact.validation.js. Gửi đi: services/contact.service.js.

export const contactSection = {
  title: 'Liên hệ với chúng tôi',
  subtitle: 'Đội ngũ MEDI-LINK luôn sẵn sàng lắng nghe và hỗ trợ bạn!',
  hint: 'Cho chúng tôi biết lĩnh vực nghiên cứu lâm sàng bạn quan tâm (nếu có).',
  submitLabel: 'Gửi',
  sendingLabel: 'Đang gửi…',
  successMessage: 'Cảm ơn bạn! MEDI-LINK đã nhận được thông tin và sẽ liên hệ lại sớm.',
  errorMessage: 'Gửi chưa thành công, vui lòng thử lại.',
  image: '/images/contact-visual.webp',
};

// `row` gom các trường đứng cạnh nhau (Họ + Tên).
export const contactFields = [
  { name: 'lastName', label: 'Họ', required: true, requiredMessage: 'Vui lòng nhập họ.', maxLength: 50, autoComplete: 'family-name', row: 'name' },
  { name: 'firstName', label: 'Tên', required: true, requiredMessage: 'Vui lòng nhập tên.', maxLength: 50, autoComplete: 'given-name', row: 'name' },
  { name: 'email', label: 'Email', type: 'email', required: true, requiredMessage: 'Vui lòng nhập email.', autoComplete: 'email' },
  { name: 'phone', label: 'Số điện thoại (không bắt buộc)', type: 'tel', autoComplete: 'tel' },
  { name: 'message', label: 'Bạn cần hỗ trợ gì?', required: true, requiredMessage: 'Vui lòng cho chúng tôi biết bạn cần hỗ trợ gì.', minLength: 10, maxLength: 2000, multiline: true },
];
