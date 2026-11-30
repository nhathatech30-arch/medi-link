// M – nội dung trang "Về MEDI-LINK" (Figma "TR01.2 · Về MEDI - LINK", 281:1299).

// Hero (281:1311)
export const aboutHero = {
  title: [
    // Tách 3 đoạn để điện thoại ngắt dòng như Figma mobile (423:1135); desktop vẫn liền một câu.
    { text: 'MEDI-LINK', accent: true },
    { text: ' – đồng hành cùng ' },
    { text: 'thử nghiệm lâm sàng ung thư' },
  ],
  description:
    'Tổ chức hỗ trợ nghiên cứu lâm sàng độc lập về ung thư, kết nối bệnh viện, nhà nghiên cứu, đơn vị tài trợ và cộng đồng người bệnh.',
  background: '/images/about-hero-ribbon.svg',
};

// Trích dẫn người sáng lập – băng xanh (281:1344).
// `portrait: null` → hiện khung tròn chờ "HÌNH ẢNH". Khi có ảnh: portrait: { src: '/images/…', alt: '…' }.
export const founderQuote = {
  quote:
    'Tại sao có MEDI-LINK? Vì cơ hội sống của một người bệnh ung thư không nên bị quyết định bởi nơi họ sinh ra hay nơi họ đang sống.',
  author: 'Nguyễn Nguyên Ngọc Thuần (Judy Sturrock), Người sáng lập – MEDI-LINK',
  portrait: null,
  portraitPlaceholder: 'HÌNH ẢNH',
};

// Sứ mệnh và Tầm nhìn (281:1350)
export const missionVision = [
  {
    id: 'su-menh',
    label: 'SỨ MỆNH',
    title: 'Hỗ trợ triển khai nghiên cứu lâm sàng đúng quy trình',
    text: 'Mở rộng thử nghiệm lâm sàng ung thư chất lượng cao ra ngoài Hà Nội và TP.HCM, bắt đầu từ Đà Nẵng; chuẩn hóa năng lực GCP cho y tế địa phương và đồng hành cùng bệnh nhân.',
  },
  {
    id: 'tam-nhin',
    label: 'TẦM NHÌN',
    title: 'Mạng lưới nghiên cứu lâm sàng ung thư đáng tin cậy',
    text: 'Trở thành hệ sinh thái ung thư tư nhân hàng đầu khu vực miền Trung và Việt Nam, nơi mọi bệnh nhân đều có cơ hội tiếp cận thử nghiệm lâm sàng, thuốc mới và sự hỗ trợ toàn diện.',
  },
];
