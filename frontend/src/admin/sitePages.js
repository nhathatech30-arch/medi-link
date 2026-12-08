// Menu quản trị chia theo trang của website.
export const SITE_PAGES = {
  home: { label: 'Trang chủ', url: '/', tabs: ['content', 'media'] },
  about: { label: 'Về MEDI-LINK', url: '/ve-medi-link', tabs: ['content', 'media'] },
  center: { label: 'SMO', url: '/center', tabs: ['content', 'media'] },
  partners: { label: 'Đối tác', url: '/doi-tac', tabs: ['partners', 'content', 'media'] },
  contact: { label: 'Liên hệ', url: '/lien-he', tabs: ['requests', 'content', 'media'] },
  // Trang Tin tức chỉ có chữ: bài viết là các sự kiện (tab "Bài viết" chỉ để xem), không có tab Hình ảnh.
  news: { label: 'Tin tức', url: '/tin-tuc', tabs: ['content', 'articles'] },
  // group 'catalog': hiện ở nhóm "Danh mục" trên menu.
  // Logo và ảnh tải ngay trong ô chọn ảnh nên không cần tab Hình ảnh.
  layout: { label: 'Header & Footer', url: '/', tabs: ['header', 'footer'], group: 'catalog' },
};
