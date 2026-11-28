// M – khối media lớn (tiêu đề + khung 1240 × 380), dùng ở nhiều trang:
//   home  – video dưới Hero trang chủ (Figma "Banner ảnh", 351:2905)
//   about – ảnh banner trang Về MEDI-LINK (Figma "Banner ảnh", 281:1359)
// Để trống nguồn thì hiện khung chờ (`placeholder`). Điền MỘT nguồn khi có nội dung:
//   youtubeId: 'dQw4w9WgXcQ'                         → phần sau "watch?v=" trong link YouTube
//   src: '/videos/le-ky-ket.mp4', poster: '/images/…' → file video đặt trong public/videos
//   image: { src: '/images/…', alt: '…' }             → ảnh tĩnh
export const featuredMedia = {
  home: {
    title: 'Lễ ký kết về Vitamin.....',
    placeholder: 'Video',
    youtubeId: null,
    src: null,
    poster: null,
    image: null,
  },
  about: {
    title: 'Lễ ký kết về Vitamin.....',
    placeholder: 'HÌNH ẢNH',
    youtubeId: null,
    src: null,
    poster: null,
    image: null,
  },
};
