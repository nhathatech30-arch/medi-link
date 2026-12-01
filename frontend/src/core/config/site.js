// Nội dung MẶC ĐỊNH của Header/Footer (Figma page "Medilink", frame 281:463). Khi backend chạy, website dùng
// nội dung sửa ở trang quản trị (Danh mục → Header & Footer).
// Các liên kết trỏ tới route riêng hoặc id section trên trang chủ; khi có trang riêng
// thì đổi `href` sang đường dẫn route.

// Trang Liên hệ (Figma "Trang liên hệ", 281:2372). Thêm `?chu-de=<id>` để chọn sẵn chủ đề trong form
// (id xem `contactTopics` trong modules/contact/models/contactPage.model.js), ví dụ '/lien-he?chu-de=smo'.
export const CONTACT_PATH = '/lien-he';
export const contactLink = (topic) => (topic ? `${CONTACT_PATH}?chu-de=${topic}` : CONTACT_PATH);

// Trang cộng đồng ONCOHUB (trụ cột 3 / Community) — website riêng.
export const ONCOHUB_URL = 'https://oncohub.medilinkvn.com/';

export const brand = {
  name: 'MEDI-LINK',
  // Logo chữ 2 màu (Figma 281:467): "Medi-" xanh lá #5C947C, "Link" vàng #F0B030.
  nameParts: [
    { text: 'Medi-', tone: 'green' },
    { text: 'Link', tone: 'gold' },
  ],
  fullName: 'MEDI-LINK',
  tagline: 'Tổ chức hỗ trợ nghiên cứu lâm sàng độc lập về ung thư',
  logo: '/images/logo-lotus.webp',
};

// Mục có `children` hiển thị thành dropdown "Các trụ cột" (Figma "Nav · 3 trụ cột (dropdown)", 327:163).
export const mainNav = [
  { label: 'Trang chủ', href: '/' },
  {
    label: 'Các trụ cột',
    children: [
      { label: 'Center (SMO)', description: 'Trung tâm vận hành nghiên cứu', href: '/center' },
      // Tạm ẩn khỏi dropdown; trang /academy vẫn giữ. Bỏ `hidden` để hiện lại.
      { label: 'Academy', description: 'Đào tạo CRC và nghiên cứu viên', href: '/academy', hidden: true },
      { label: 'Community', description: 'Cộng đồng bệnh nhân và chuyên gia', href: ONCOHUB_URL },
    ],
  },
  { label: 'Đối tác', href: '/doi-tac' },
  { label: 'Về MEDI-LINK', href: '/ve-medi-link' },
];

export const headerCta = { label: 'Liên hệ hợp tác', href: CONTACT_PATH };

// Footer (Figma 281:1267)
export const footerNav = {
  title: 'ĐIỀU HƯỚNG',
  links: [
    { label: 'Giới thiệu', href: '/#gioi-thieu' },
    { label: 'Center', href: '/center' },
    { label: 'Academy', href: '/academy', hidden: true }, // tạm ẩn, trang /academy vẫn giữ
    { label: 'Community', href: ONCOHUB_URL },
    { label: 'Đối tác', href: '/doi-tac' },
    { label: 'Tin tức và Tài liệu', href: '#' },
    { label: 'Liên hệ', href: CONTACT_PATH },
  ],
};

export const footerLegal = {
  title: 'PHÁP LÝ',
  links: [{ label: 'Chính sách bảo mật và điều khoản', href: '#' }],
};

// Thông tin liên hệ của công ty — dùng chung cho footer và trang Liên hệ (sửa ở đây là đổi cả hai nơi).
export const contactInfo = {
  title: 'LIÊN HỆ',
  company: 'CÔNG TY TNHH ĐẦU TƯ Y TẾ MEDI - LINK',
  taxCode: '0402365152',
  phone: { label: '0901 141 599', href: 'tel:+84901141599' },
  email: { label: 'Info@medilinkvn.com', href: 'mailto:Info@medilinkvn.com' },
  address: 'Số 08 Trần Nam Trung, Phường Hòa Xuân, Thành phố Đà Nẵng, Việt Nam',
};

export const copyright =
  '© 2026 MEDI-LINK – Công ty TNHH Đầu tư Y tế Medi - Link. Nội dung trên website mang tính thông tin, không thay thế tư vấn y khoa.';
