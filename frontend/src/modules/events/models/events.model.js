// M – section "Các sự kiện về MEDI-LINK" (Figma "Tác động", 351:3130).
// Mỗi sự kiện: `image` để null thì hiện khung chờ "HÌNH ẢNH"; khi có ảnh thì điền
// { src: '/images/…', alt: '…' }. `href`: link bài viết chi tiết ('#' khi chưa có).
// Nội dung trong ngoặc vuông là chữ tạm từ Figma — thay bằng sự kiện thật.
export const eventsSection = {
  title: 'Các sự kiện về MEDI-LINK',
  readMore: 'Đọc tiếp',
  showMore: 'Xem thêm',
  imagePlaceholder: 'HÌNH ẢNH',
};

export const events = [
  {
    id: 'su-kien-1',
    meta: '[Năm] · [Lĩnh vực]',
    title: '[Tiêu đề câu chuyện thành công]',
    excerpt: '[Mô tả ngắn 2 dòng về nghiên cứu hoặc thành tựu.]',
    href: '#',
    image: null,
  },
  {
    id: 'su-kien-2',
    meta: '[Năm] · [Lĩnh vực]',
    title: '[Tiêu đề câu chuyện thành công]',
    excerpt: '[Mô tả ngắn 2 dòng về nghiên cứu hoặc thành tựu.]',
    href: '#',
    image: null,
  },
];
