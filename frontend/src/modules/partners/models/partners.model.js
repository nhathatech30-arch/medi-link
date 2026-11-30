// M – dữ liệu trang Đối tác (Figma "TR01.4 · Đối tác", 281:2645).
// Thêm / sửa đối tác chỉ cần sửa file này: danh sách cạnh bản đồ, tooltip bản đồ và lưới thẻ cùng đọc từ `partners`.
import vietnamMapSvg from '../assets/vietnam-map.svg?raw';

// Phần đầu trang (281:2725)
export const partnersIntro = {
  title: 'Các đối tác của MEDI-LINK',
  description:
    'Bệnh viện, doanh nghiệp và tổ chức cùng chia sẻ nguồn lực, thông tin chuyên môn và cơ hội tiếp cận điều trị cho người bệnh.',
};

export const regions = {
  bac: 'MIỀN BẮC',
  trung: 'MIỀN TRUNG',
  tayNguyen: 'TÂY NGUYÊN',
  nam: 'MIỀN NAM',
};

// Tag bên phải thẻ danh sách (Figma 297:372, 281:2829).
// `potential`: đối tác tiềm năng — chưa chính thức; tên trong tooltip bản đồ có thêm `mapSuffix`.
export const partnerTypes = {
  sponsor: { label: 'NHÀ TÀI TRỢ' },
  spoke: { label: 'SPOKE' },
  potential: { label: 'TIỀM NĂNG', mapSuffix: ' (tiềm năng)' },
};

// Điểm kết nối chưa có tên / trang chi tiết (`comingSoon: true` ở đối tác):
// hiện `linkText` thay cho "Xem chi tiết", tooltip bản đồ hiện `mapNote` thay cho tên.
export const comingSoon = { linkText: 'Coming soon', mapNote: 'Tiềm năng' };

// Tab lọc lưới thẻ (281:2663). `hidden: true` → tạm ẩn tab, xoá cờ để bật lại.
export const categories = [
  { id: 'all', label: 'Tất cả' },
  { id: 'hospital', label: 'Bệnh viện' },
  { id: 'sponsor-cro', label: 'Nhà tài trợ & CRO' },
  { id: 'organization', label: 'Tổ chức & Hiệp hội', hidden: true },
  { id: 'potential', label: 'Đối tác tiềm năng' },
];

export const emptyCategoryText = 'Chưa có đối tác trong nhóm này.';

// Ghi chú đứng trước nhóm đối tác tiềm năng trong lưới thẻ (Figma 452:242 / mobile 452:245).
export const potentialNote = {
  title: 'Đối tác tiềm năng',
  text: 'Các đơn vị đang được kết nối, chưa phải đối tác chính thức của MEDI-LINK.',
};

// Chú giải màu dưới bản đồ (281:2788). `pin`: chấm ghim trên bản đồ cùng màu.
// `textColor` (không bắt buộc): màu chữ "MIỀN · Tỉnh" ở thẻ danh sách, mặc định xanh thương hiệu.
// Lưu ý: màu các tỉnh nằm sẵn trong vietnam-map.svg (export từ Figma) — đổi màu ở đây thì export lại bản đồ.
export const mapLegend = [
  {
    id: 'mien-trung',
    color: '#164e70',
    label: 'Miền Trung',
    text: 'BV Ung bướu ĐN, BV ĐK Hòa Xuân ĐN, BV ĐK Quốc tế Huế',
    pin: '/images/partners/pin-mien-trung.svg',
  },
  {
    id: 'tay-nguyen',
    color: '#c2a05a',
    textColor: '#8a6a25',
    label: 'Tây Nguyên',
    text: 'Bệnh viện Đại học Y Dược Buôn Ma Thuột',
    pin: '/images/partners/pin-tay-nguyen.svg',
  },
  {
    id: 'mien-bac',
    color: '#2e8b8b',
    label: 'Miền Bắc',
    text: 'Công ty Cổ phần Đầu tư DDA Việt Nam',
    pin: '/images/partners/pin-mien-bac.svg',
  },
  {
    id: 'mien-nam',
    color: '#5b9a6b',
    label: 'Miền Nam',
    text: 'BV Đa khoa Đồng Nai (tiềm năng)',
    pin: '/images/partners/pin-mien-nam.svg',
  },
  {
    id: 'tiem-nang',
    color: '#9fc3d6',
    label: 'Tiềm năng',
    text: 'TP. Hồ Chí Minh',
    pin: '/images/partners/pin-sap-ra-mat.svg',
  },
];

// Bản đồ (281:2733). Toạ độ px theo khung 400 × 560 của Figma; view đổi sang % để co giãn.
// SVG export nguyên bản từ Figma, chèn inline để rê chuột / bấm vào từng tỉnh. Mỗi tỉnh là một
// <path id="Tỉnh · <tên>">; tỉnh có đối tác nhận ra bằng cách so <tên> với trường `province` của `partners`.
export const partnerMap = {
  eyebrow: 'BẢN ĐỒ KHU VỰC',
  title: 'Khu vực mạng lưới kết nối',
  image: {
    svg: vietnamMapSvg,
    provinceIdPrefix: 'Tỉnh · ',
    alt: 'Bản đồ Việt Nam 34 tỉnh, thành, tô màu các khu vực có đối tác của MEDI-LINK',
    width: 400,
    height: 560,
  },
  // `pin`: góc trên trái chấm ghim 18 × 18; `tag`: góc trên trái nhãn tên.
  pins: [
    { label: 'Hà Nội', legendId: 'mien-bac', pin: [138, 82], tag: [160, 75] },
    { label: 'Huế', legendId: 'mien-trung', pin: [205, 248], tag: [240, 212] },
    { label: 'Đà Nẵng', legendId: 'mien-trung', pin: [225.7, 259], tag: [249, 252] },
    { label: 'Đắk Lắk', legendId: 'tay-nguyen', pin: [220.3, 381], tag: [246, 374] },
    { label: 'Đồng Nai', legendId: 'mien-nam', pin: [184, 421], tag: [212, 412] },
    { label: 'TP. Hồ Chí Minh', legendId: 'tiem-nang', pin: [182, 462], tag: [212, 458] },
  ],
  // `edge: 'right'`: chú thích chạm mép phải khung — trên điện thoại canh theo mép phải để không tràn.
  captions: [
    { text: 'Quần đảo Hoàng Sa', at: [330, 284], edge: 'right' },
    { text: 'Quần đảo Trường Sa', at: [300, 528] },
  ],
};

// Mỗi đối tác:
// - logo: ảnh cho thẻ lưới; logoRound: ảnh tròn 72px cho danh sách cạnh bản đồ (Figma cắt riêng từng logo).
//   null → ô placeholder (chữ `logoText`, mặc định "[Logo]").
// - type: khoá trong `partnerTypes`; category: id trong `categories`; legendId: id trong `mapLegend`.
//   Đối tác tiềm năng: type 'potential' + category 'potential' → nằm sau ghi chú `potentialNote`.
// - cardLabel: dòng nhãn nhỏ trên thẻ lưới; summary: mô tả ngắn (danh sách); description: mô tả (thẻ lưới).
// - detailUrl: trang chi tiết — chưa có, tạm để '#'. `comingSoon: true`: chưa có trang, hiện "Coming soon".
// Thứ tự theo Figma: đối tác chính thức trước, đối tác tiềm năng sau.
export const partners = [
  {
    slug: 'dda-viet-nam',
    name: 'Công ty Cổ phần Đầu tư DDA Việt Nam',
    logo: '/images/partners/dda-viet-nam.webp',
    logoRound: '/images/partners/dda-viet-nam-round.webp',
    region: 'bac',
    province: 'Hà Nội',
    type: 'sponsor',
    category: 'sponsor-cro',
    legendId: 'mien-bac',
    cardLabel: 'NHÀ TÀI TRỢ · DOANH NGHIỆP',
    summary: 'Doanh nghiệp thực phẩm chức năng.',
    description: 'Nghiên cứu và phát triển thực phẩm chức năng từ nguyên liệu hữu cơ, tự nhiên.',
    detailUrl: '#',
  },
  {
    slug: 'bv-ung-buou-da-nang',
    name: 'Bệnh viện Ung bướu Đà Nẵng',
    logo: '/images/partners/bv-ung-buou-da-nang.webp',
    logoRound: '/images/partners/bv-ung-buou-da-nang-round.webp',
    region: 'trung',
    province: 'Đà Nẵng',
    type: 'spoke',
    category: 'hospital',
    legendId: 'mien-trung',
    cardLabel: 'BỆNH VIỆN · MIỀN TRUNG',
    summary: 'Site nghiên cứu trong mạng lưới.',
    description: 'Site nghiên cứu trong mạng lưới Hub – Spoke tại khu vực miền Trung.',
    detailUrl: '#',
  },
  {
    slug: 'bv-da-khoa-hoa-xuan-da-nang',
    name: 'Bệnh viện Đa khoa Hòa Xuân Đà Nẵng',
    logo: null, // chưa có logo (Figma 438:256: ô "[Logo bệnh viện]")
    logoRound: null,
    logoText: '[Logo bệnh viện]',
    region: 'trung',
    province: 'Đà Nẵng',
    type: 'spoke',
    category: 'hospital',
    legendId: 'mien-trung',
    cardLabel: 'BỆNH VIỆN · MIỀN TRUNG',
    summary: 'Site nghiên cứu trong mạng lưới.',
    description: 'Site nghiên cứu trong mạng lưới Hub – Spoke tại khu vực miền Trung.',
    detailUrl: '#',
  },
  {
    slug: 'bv-quoc-te-hue',
    name: 'Bệnh viện Đa khoa Quốc tế Huế',
    logo: '/images/partners/bv-quoc-te-hue.webp',
    logoRound: '/images/partners/bv-quoc-te-hue-round.webp',
    region: 'trung',
    province: 'Huế',
    type: 'spoke',
    category: 'hospital',
    legendId: 'mien-trung',
    cardLabel: 'BỆNH VIỆN · MIỀN TRUNG',
    summary: 'Site nghiên cứu trong mạng lưới.',
    description: 'Site nghiên cứu trong mạng lưới Hub – Spoke tại khu vực miền Trung.',
    detailUrl: '#',
  },
  {
    slug: 'bv-dhyd-buon-ma-thuot',
    name: 'Bệnh viện Đại học Y Dược Buôn Ma Thuột',
    logo: '/images/partners/bv-dhyd-buon-ma-thuot.webp',
    logoRound: '/images/partners/bv-dhyd-buon-ma-thuot-round.webp',
    region: 'tayNguyen',
    province: 'Đắk Lắk',
    type: 'spoke',
    category: 'hospital',
    legendId: 'tay-nguyen',
    cardLabel: 'BỆNH VIỆN · TÂY NGUYÊN',
    summary: 'Site nghiên cứu trong mạng lưới.',
    description: 'Site nghiên cứu trong mạng lưới Hub – Spoke tại khu vực Tây Nguyên.',
    detailUrl: '#',
  },
  // ---- Đối tác tiềm năng (sau ghi chú `potentialNote`) ----
  {
    slug: 'bv-trung-uong-hue',
    name: 'Bệnh viện Trung ương Huế',
    logo: '/images/partners/bv-trung-uong-hue.webp',
    logoRound: '/images/partners/bv-trung-uong-hue-round.webp',
    region: 'trung',
    province: 'Huế',
    type: 'potential',
    category: 'potential',
    legendId: 'mien-trung',
    cardLabel: 'ĐỐI TÁC TIỀM NĂNG · MIỀN TRUNG',
    summary: 'Site nghiên cứu trong mạng lưới.',
    description: 'Bệnh viện tiềm năng của mạng lưới Hub – Spoke tại khu vực miền Trung.',
    detailUrl: '#',
  },
  {
    slug: 'bv-da-khoa-dong-nai',
    name: 'Bệnh viện Đa khoa Đồng Nai',
    logo: '/images/partners/bv-da-khoa-dong-nai.webp',
    logoRound: '/images/partners/bv-da-khoa-dong-nai-round.webp',
    region: 'nam',
    province: 'Đồng Nai',
    type: 'potential',
    category: 'potential',
    legendId: 'mien-nam',
    cardLabel: 'ĐỐI TÁC TIỀM NĂNG · MIỀN NAM',
    summary: 'Site nghiên cứu trong mạng lưới.',
    description: 'Bệnh viện tiềm năng của mạng lưới Hub – Spoke tại khu vực miền Nam.',
    detailUrl: '#',
  },
  {
    // Điểm kết nối tiềm năng: chưa có tên / logo / trang chi tiết.
    slug: 'tp-ho-chi-minh',
    name: 'TP. Hồ Chí Minh',
    logo: null,
    logoRound: null,
    region: 'nam',
    province: 'TP. Hồ Chí Minh',
    type: 'potential',
    category: 'potential',
    comingSoon: true,
    legendId: 'tiem-nang',
    cardLabel: 'ĐỐI TÁC TIỀM NĂNG · TP. HỒ CHÍ MINH',
    summary: 'Điểm kết nối mới trong mạng lưới.',
    description: 'Điểm kết nối tiềm năng của mạng lưới.',
    detailUrl: null,
  },
];

// Ô logo khi chưa có logo.
export const logoPlaceholder = {
  round: '/images/partners/logo-placeholder-round.svg',
  text: '[Logo]',
};
