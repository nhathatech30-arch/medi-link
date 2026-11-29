// M – nội dung Hero + "Về chúng tôi". Hiện tĩnh; sau này lấy từ API /about.
// `parts` tách tiêu đề thành các đoạn để view tô màu đoạn có accent: true.

export const hero = {
  title: [
    { text: 'Tổ chức hỗ trợ ' },
    { text: 'thử nghiệm', accent: true },
    { text: ' ' },
    { text: 'lâm sàng', accent: true },
    { text: ' độc lập về ung thư' },
  ],
  lead: 'Chúng tôi xây dựng đội ngũ hỗ trợ không phiền toái cho nghiên cứu của bạn.',
  description:
    'MEDI-LINK đồng hành cùng Sponsor/CRO, site nghiên cứu và cộng đồng người bệnh: minh bạch, đúng quy định, không thay thế vai trò CRO.',
  image: { src: '/images/photo-lab.webp', alt: 'Nhà nghiên cứu quan sát mẫu dưới kính hiển vi trong phòng thí nghiệm' },
  background: '/images/hero-bg.svg',
  // Điện thoại (< 576px): line-art dựng dọc riêng (Figma mobile 423:255).
  backgroundMobile: '/images/hero-bg-mobile.svg',
};

export const whoWeAre = {
  title: 'Về chúng tôi',
  description:
    'Ung thư không chỉ là hành trình điều trị bệnh, mà còn là hành trình tìm kiếm hy vọng, thông tin và sự đồng hành. MEDI-LINK Onco mong muốn thu hẹp khoảng cách giữa bệnh nhân Việt Nam với những tiến bộ y học.',
  checklist: [
    'Mở rộng cơ hội tiếp cận',
    'Cùng mô hình với MEDI-LINK Global (Úc)',
    'Hệ sinh thái ung thư hàng đầu',
    'Kết nối · Tri thức · Cộng đồng',
  ],
  cta: { label: 'Tìm hiểu MEDI-LINK Onco', href: '#ba-tru-cot' },
  image: { src: '/images/photo-lab.webp', alt: 'Nhà nghiên cứu MEDI-LINK làm việc trong phòng thí nghiệm' },
  icons: {
    check: '/images/icon-check.svg',
    accentDot: '/images/accent-dot.svg',
    accentRing: '/images/accent-ring.svg',
  },
};
