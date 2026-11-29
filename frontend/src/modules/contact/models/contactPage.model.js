// M – nội dung trang Liên hệ (Figma "Trang liên hệ", 281:2372) — route /lien-he.
// Thông tin công ty (điện thoại, email, địa chỉ, MST) KHÔNG viết ở đây mà lấy từ `contactInfo`
// trong core/config/site.js, để footer và trang này luôn khớp nhau.
// Các frame bị ẩn trong Figma ("Ba gói dịch vụ" 281:2434, "CTA (cũ – ẩn)" 281:2462) không làm.
import { contactInfo } from '@core/config/site.js';

// Giới thiệu (283:254)
export const contactIntro = {
  eyebrow: 'LIÊN HỆ',
  title: 'Liên hệ với MEDI-LINK',
  description:
    'Đội ngũ MEDI-LINK luôn sẵn sàng lắng nghe và hỗ trợ bạn về triển khai nghiên cứu lâm sàng, đào tạo và hợp tác.',
};

// Chủ đề "Bạn quan tâm đến" (283:282). `id` dùng trong link: /lien-he?chu-de=<id> (xem contactLink trong site.js).
export const contactTopics = [
  { id: 'smo', label: 'Dịch vụ SMO' },
  { id: 'academy', label: 'Academy' },
  { id: 'doi-tac', label: 'Hợp tác đối tác' },
  { id: 'khac', label: 'Khác' },
];

// Thẻ form (283:259)
export const contactForm = {
  title: 'Gửi yêu cầu cho chúng tôi',
  description: 'Điền thông tin bên dưới, MEDI-LINK sẽ phản hồi trong vòng 1–2 ngày làm việc.',
  submitLabel: 'Gửi yêu cầu',
  sendingLabel: 'Đang gửi…',
  consent: 'Bằng việc gửi biểu mẫu, bạn đồng ý để MEDI-LINK liên hệ lại. Thông tin của bạn được bảo mật.',
  errorSummary: 'Vui lòng kiểm tra lại các ô được đánh dấu đỏ ở trên.',
  errorMessage: 'Gửi chưa thành công, vui lòng thử lại sau ít phút hoặc gọi cho chúng tôi.',
  success: {
    title: 'Đã gửi yêu cầu thành công!',
    message: 'Cảm ơn bạn đã liên hệ. MEDI-LINK đã nhận được thông tin và sẽ phản hồi trong vòng 1–2 ngày làm việc.',
    again: 'Gửi yêu cầu khác',
  },
  image: '/images/contact-visual.webp', // cùng ảnh với form trang chủ
};

// Trường của form. `row`: các trường cùng hàng trên desktop. `type: 'choice'` = nhóm chip chọn 1.
export const contactPageFields = [
  { name: 'lastName', label: 'Họ', placeholder: 'Nguyễn', required: true, requiredMessage: 'Vui lòng nhập họ.', maxLength: 50, autoComplete: 'family-name', row: 1 },
  { name: 'firstName', label: 'Tên', placeholder: 'Văn A', required: true, requiredMessage: 'Vui lòng nhập tên.', maxLength: 50, autoComplete: 'given-name', row: 1 },
  { name: 'email', label: 'Email', placeholder: 'email@congty.vn', type: 'email', required: true, requiredMessage: 'Vui lòng nhập email.', autoComplete: 'email', row: 2 },
  { name: 'phone', label: 'Số điện thoại', placeholder: 'Không bắt buộc', type: 'tel', autoComplete: 'tel', row: 2 },
  { name: 'topic', label: 'Bạn quan tâm đến', type: 'choice', options: contactTopics, required: true, requiredMessage: 'Vui lòng chọn lĩnh vực bạn quan tâm.' },
  {
    name: 'message',
    label: 'Nội dung cần hỗ trợ',
    placeholder: 'Mô tả ngắn lĩnh vực nghiên cứu lâm sàng bạn quan tâm…',
    required: true,
    requiredMessage: 'Vui lòng nhập nội dung cần hỗ trợ.',
    minLength: 10,
    maxLength: 2000,
    multiline: true,
  },
];

// Thông tin liên hệ (283:300) – 4 thẻ, dữ liệu lấy từ site.js.
export const contactInfoCards = [
  { id: 'phone', label: 'Điện thoại', icon: '/images/contact/icon-phone.svg', lines: [contactInfo.phone.label], href: contactInfo.phone.href },
  { id: 'email', label: 'Email', icon: '/images/contact/icon-email.svg', lines: [contactInfo.email.label], href: contactInfo.email.href },
  {
    id: 'address',
    label: 'Địa chỉ',
    icon: '/images/contact/icon-address.svg',
    lines: [contactInfo.address],
    // Mở Google Maps (tab mới) tại địa chỉ công ty.
    href: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(contactInfo.address)}`,
  },
  { id: 'tax', label: 'Mã số thuế', icon: '/images/contact/icon-tax.svg', lines: [contactInfo.taxCode, contactInfo.company] },
];
