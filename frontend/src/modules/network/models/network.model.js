// M – Mô hình Hub – Spoke (Figma "Mạng lưới Site", 281:1052).
// `tone` chọn màu tag: hub (xanh đậm), spoke (xanh nhạt), principle (vàng).

export const hubSpoke = {
  title: [
    { text: 'Mô hình ' },
    { text: 'Hub – Spoke', accent: true },
    { text: ': kết nối để cùng phục vụ người bệnh' },
  ],
  description:
    'MEDI-LINK đóng vai trò đầu mối trung lập, kết nối các bệnh viện trong mạng lưới để người bệnh ung thư dễ tiếp cận thông tin và cơ hội điều trị phù hợp. MEDI-LINK không thay thế và không cạnh tranh với bất kỳ bệnh viện nào.',
  image: {
    src: '/images/hub-spoke.webp',
    alt: 'Sơ đồ Hub – Spoke: MEDI-LINK ở trung tâm kết nối với Bệnh viện 1, 2 và 3',
  },
  roles: [
    {
      tag: 'HUB',
      tone: 'hub',
      name: 'MEDI-LINK',
      text: 'Đầu mối trung tâm tiếp nhận nhu cầu, điều phối thông tin và kết nối người bệnh với bệnh viện phù hợp một cách trung lập, minh bạch.',
    },
    {
      tag: 'SPOKE',
      tone: 'spoke',
      name: 'Bệnh viện',
      text: 'Các bệnh viện liên kết giữ vai trò chuyên môn và tự chủ trong chẩn đoán, điều trị. Qua MEDI-LINK, mỗi bệnh viện chia sẻ nguồn lực và thông tin chuyên môn, mở rộng cơ hội tiếp cận điều trị cho người bệnh.',
    },
    {
      tag: 'NGUYÊN TẮC',
      tone: 'principle',
      name: 'Trung lập – Minh bạch',
      text: 'Mọi kết nối dựa trên nhu cầu và mức độ phù hợp về chuyên môn, không dựa trên số lượng người bệnh của từng bệnh viện. Quyết định điều trị luôn thuộc về người bệnh và bác sĩ điều trị.',
    },
  ],
  // Bản đồ mạng lưới nằm ở trang Đối tác.
  // Mở trang Đối tác và cuộn tới khung bản đồ (id "ban-do" trong PartnerMap.jsx).
  cta: { label: 'Xem bản đồ mạng lưới', href: '/doi-tac#ban-do' },
};
