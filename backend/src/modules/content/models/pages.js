// Các trang trên menu quản trị.
export const PAGES = {
  home: 'Trang chủ',
  about: 'Về MEDI-LINK',
  center: 'SMO',
  partners: 'Đối tác',
  contact: 'Liên hệ',
  news: 'Tin tức',
  layout: 'Header & Footer', // phần đầu và chân trang, dùng cho toàn website
};

export const PAGE_IDS = Object.keys(PAGES);

// Trang có ảnh riêng trong thư viện (cột `page` của bảng media chỉ nhận các giá trị này).
// Trang Tin tức chỉ có chữ, không có ảnh.
export const MEDIA_PAGES = PAGE_IDS.filter((id) => id !== 'news');

// Trang có khu sự kiện.
export const EVENT_PAGES = ['home', 'about'];
