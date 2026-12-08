// M – trang "Tin tức" (Figma "TR01.1 · Danh sách tin tức MediLink", 532:365) — route /tin-tuc.
// Bài viết là các sự kiện của trang chủ (quản lý ở trang quản trị → Sự kiện); ở đây chỉ có chữ cố định.
import { CONTACT_PATH } from '@core/config/site.js';

export const newsHero = {
  breadcrumb: [{ label: 'Trang chủ', href: '/' }, { label: 'Tin tức' }],
  title: [{ text: 'Tin tức', accent: true }, { text: ', bài báo về hoạt động của MEDI - LINK' }],
  description: 'Cập nhật các bài viết, thông cáo và bài báo nhắc đến MEDI - LINK.',
  background: '/images/about-hero-ribbon.svg', // trùng ribbon trong Figma 532:378
};

export const newsSection = {
  featuredLabel: 'TIN NỔI BẬT',
  listTitle: 'Bài viết',
  empty: 'Chưa có bài viết trong mục này.',
  pagination: 'Phân trang',
  nextPage: 'Trang sau',
};

export const NEWS_PER_PAGE = 6;

// Tab hiện tất cả bài; các tab dưới đây lọc theo `field` = phần "lĩnh vực" trong nhãn "Năm · Lĩnh vực" của sự kiện.
export const newsAllLabel = 'Tất cả';
export const newsTabs = [
  { id: 'cau-chuyen', label: 'Câu chuyện', field: 'Câu chuyện' },
  { id: 'su-kien', label: 'Sự kiện', field: 'Sự kiện' },
  { id: 'nghien-cuu', label: 'Nghiên cứu đổi mới', field: 'Nghiên cứu đổi mới' },
];

export const newsExplore = {
  title: 'Khám phá MEDI-LINK',
  links: [
    {
      id: 'tim-hieu',
      title: 'Tìm hiểu về MEDI-LINK',
      description: 'Tổ chức hỗ trợ nghiên cứu lâm sàng độc lập về ung thư.',
      href: '/ve-medi-link',
    },
    {
      id: 'smo',
      title: 'Các dịch vụ SMO',
      description: '12 dịch vụ hỗ trợ triển khai nghiên cứu tại site.',
      href: '/center#dich-vu',
    },
    {
      id: 'doi-tac',
      title: 'Mạng lưới đối tác',
      description: 'Bản đồ và danh sách bệnh viện, đơn vị cùng triển khai nghiên cứu.',
      href: '/doi-tac',
    },
  ],
};

export const newsContact = {
  label: 'LIÊN HỆ CHÚNG TÔI',
  title: 'Cần tư vấn nghiên cứu lâm sàng?',
  cta: { label: 'Liên hệ hợp tác', href: CONTACT_PATH },
};
