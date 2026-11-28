// M – section video nổi bật dưới Hero (Figma "Banner ảnh", 351:2905).
// Khi có video, điền MỘT trong hai nguồn (để null thì hiện khung chờ "Video"):
//   youtubeId: 'dQw4w9WgXcQ'                       → phần sau "watch?v=" trong link YouTube
//   src: '/videos/le-ky-ket.mp4', poster: '/images/…' → file đặt trong public/videos
export const featuredVideo = {
  title: 'Lễ ký kết về Vitamin.....',
  placeholder: 'Video',
  youtubeId: null,
  src: null,
  poster: null,
};
