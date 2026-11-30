// M – "Đội ngũ chuyên gia đồng hành của MEDI-LINK" (Figma 281:1372, trang Về MEDI-LINK).
// Mỗi chuyên gia: `photo: null` → khung viền đứt chờ ảnh; khi có ảnh: photo: { src: '/images/…', alt: '…' }.
// Thứ tự trong mảng = thứ tự hiển thị (3 người hàng trên, phần còn lại hàng dưới, căn giữa).
// Nội dung trong ngoặc vuông là chữ tạm từ Figma — thay bằng thông tin thật.
export const expertsSection = {
  title: [
    { text: 'Đội ngũ ' },
    { text: 'chuyên gia', accent: true },
    { text: ' đồng hành của MEDI-LINK' },
  ],
  description:
    'Các chuyên gia về nghiên cứu lâm sàng, y khoa và vận hành giúp MEDI-LINK bảo đảm chất lượng và tính minh bạch trong từng hoạt động.',
  background: '/images/experts-bg.webp',
};

export const experts = [
  { id: 'chuyen-gia-2', name: '[Họ tên chuyên gia]', role: '[Chức danh · Lĩnh vực chuyên môn]', photo: null },
  { id: 'chuyen-gia-3', name: '[Họ tên chuyên gia]', role: '[Chức danh · Lĩnh vực chuyên môn]', photo: null },
  {
    id: 'timmy-lam',
    name: 'Timmy Lam',
    role: 'NCS Tiến sĩ công nghệ y tế – Cố vấn về quy trình và hệ thống nghiên cứu lâm sàng',
    photo: { src: '/images/expert-timmy-lam.webp', alt: 'Chân dung Timmy Lam' },
    mobileLast: true, // điện thoại: đứng riêng ở cuối, căn giữa (Figma mobile 423:1179)
  },
  { id: 'chuyen-gia-4', name: '[Họ tên chuyên gia]', role: '[Chức danh · Lĩnh vực chuyên môn]', photo: null },
  { id: 'chuyen-gia-5', name: '[Họ tên chuyên gia]', role: '[Chức danh · Lĩnh vực chuyên môn]', photo: null },
];
