// M – Ba trụ cột (Figma "Ba trụ cột", 281:772).
// `layout` là toạ độ trong khung thiết kế 1440 × 360 (px): x = tâm theo chiều ngang,
// nodeTop / labelTop / descTop = mép trên của nút tròn, nhãn và đoạn mô tả.
// `layoutTwo`: toạ độ khi chỉ còn 2 trụ cột hiện (Academy đang `hidden`) — hai thẻ đối xứng quanh tâm
// (x = 480 / 960), nút nằm đúng trên đường sóng; nhãn cách nút 77, mô tả cách nút 116 như thiết kế gốc.
// Khi hiện lại đủ 3 trụ cột, controller tự dùng `layout` gốc theo Figma.
// `href`: Center → trang /center; Academy → trang /academy; ONCOHUB là website riêng.

import { ONCOHUB_URL } from '@core/config/site.js';

export const DESIGN_WIDTH = 1440;

export const pillarsSection = {
  // Tạm ẩn cả section trên trang chủ (desktop + mobile). Bỏ dòng này để hiện lại; dữ liệu bên dưới giữ nguyên.
  hidden: true,
  title: [
    { text: 'Ba trụ cột MEDI-LINK hướng đến và ' },
    { text: 'đang thực hiện', accent: true },
  ],
  description:
    'Từ dịch vụ hỗ trợ nghiên cứu, đào tạo nhân lực đến nâng cao nhận thức cộng đồng, MEDI-LINK triển khai đồng thời cả ba trụ cột.',
  hint: '(click vào từng mục để xem chi tiết)',
  wave: '/images/pillars-wave.svg',
};

export const pillars = [
  {
    id: 'center',
    name: 'Center',
    kicker: 'TRỤ CỘT 1',
    description: 'Cung cấp các dịch vụ SMO cho site và Sponsor/CRO theo ba gói: cơ bản, đầy đủ, cao cấp.',
    href: '/center',
    icon: { src: '/images/icon-center.svg', width: 60, height: 70 },
    layout: { x: 267, nodeTop: 147, labelTop: 70, descX: 258, descTop: 263 },
    layoutTwo: { x: 480, nodeTop: 78, labelTop: 1, descX: 480, descTop: 194 },
  },
  {
    id: 'academy',
    name: 'Academy',
    kicker: 'TRỤ CỘT 2',
    description: 'Đào tạo điều phối viên nghiên cứu lâm sàng (CRC) và nhân sự nghiên cứu.',
    href: '/academy',
    hidden: true, // tạm ẩn khỏi trang chủ; trang /academy vẫn giữ. Bỏ dòng này để hiện lại.
    icon: { src: '/images/icon-academy.svg', width: 68, height: 74 },
    layout: { x: 740, nodeTop: 20, labelTop: 127, descX: 734, descTop: 213 },
  },
  {
    id: 'oncohub',
    name: 'ONCOHUB',
    kicker: 'TRỤ CỘT 3',
    description: 'Nâng cao nhận thức cộng đồng về thử nghiệm lâm sàng trong ung thư.',
    href: ONCOHUB_URL,
    icon: { src: '/images/icon-oncohub.svg', width: 68, height: 48.667 },
    layout: { x: 1194, nodeTop: 150, labelTop: 79, descX: 1192, descTop: 286 },
    layoutTwo: { x: 960, nodeTop: 97, labelTop: 20, descX: 960, descTop: 213 },
  },
];
