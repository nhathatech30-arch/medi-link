// M – nội dung trang Center (SMO) (Figma "TR02 · Center", 281:1815).
// Các frame bị ẩn trong Figma ("Ba gói dịch vụ" 281:1877, băng CTA 281:1906) chưa làm.
import { contactLink } from '@core/config/site.js';

// Hero (281:1827)
export const centerHero = {
  title: [
    { text: 'Dịch vụ SMO ' },
    { text: 'trọn gói', accent: true },
    { text: ' tại site nghiên cứu' },
  ],
  description:
    'Mười hai nhóm dịch vụ và ba gói cho Sponsor/CRO và các site, để nghiên cứu vận hành đúng quy trình.',
  // Mở trang Liên hệ, chọn sẵn chủ đề "Dịch vụ SMO".
  // `hidden: true`: tạm ẩn nút trên mọi kích thước màn hình; bỏ dòng hidden để hiện lại.
  cta: { label: 'Yêu cầu báo giá', href: contactLink('smo'), hidden: true },
  background: '/images/center-hero-ribbon.svg',
};

// Mười hai nhóm dịch vụ SMO (281:1856)
export const servicesSection = {
  title: [{ text: '12 ' }, { text: 'dịch vụ SMO', accent: true }],
  description: 'Mỗi nhóm gồm các hạng mục chính; phạm vi cụ thể được thống nhất theo từng nghiên cứu.',
  background: '/images/services-bg.webp',
};

// Mỗi thẻ: `description` không bắt buộc. Icon 28 × 28 (Figma component "Thẻ dịch vụ", 243:20).
export const services = [
  {
    id: 'de-cuong',
    number: '01',
    title: 'Tư vấn hướng dẫn viết và hoàn thiện đề cương nghiên cứu',
    description: 'Giấy tờ pháp lý, xin giấy phép hội đồng đạo đức',
    icon: '/images/service-01.svg',
  },
  {
    id: 'dieu-phoi-vien',
    number: '02',
    title: 'Cung cấp điều phối viên thử nghiệm lâm sàng',
    description: 'Đạt tiêu chuẩn GCP, có kinh nghiệm thực chiến theo tiêu chuẩn của Úc',
    icon: '/images/service-02.svg',
  },
  {
    id: 'trung-tam-nghien-cuu',
    number: '03',
    title: 'Các bệnh viện hoặc trung tâm nghiên cứu',
    icon: '/images/service-03.svg',
  },
  {
    id: 'ho-so-tai-lieu',
    number: '04',
    title: 'Quản lý hồ sơ và tài liệu nghiên cứu',
    icon: '/images/service-04.svg',
  },
  {
    id: 'du-lieu',
    number: '05',
    title: 'Hỗ trợ nhập và quản lý dữ liệu nghiên cứu (CRF/eCRF)',
    icon: '/images/service-05.svg',
  },
  {
    id: 'query',
    number: '06',
    title: 'Hỗ trợ xử lý Query',
    icon: '/images/service-06.svg',
  },
  {
    id: 'tuyen-chon',
    number: '07',
    title: 'Hỗ trợ tuyển và theo dõi người tham gia nghiên cứu',
    icon: '/images/service-07.svg',
  },
  {
    id: 'thu-tuc',
    number: '08',
    title: 'Hỗ trợ thủ tục liên quan đến hội đồng đạo đức và cơ quan quản lý',
    icon: '/images/service-08.svg',
  },
  {
    id: 'kiem-dinh',
    number: '09',
    title: 'Quản lý, kiểm tra và kiểm định TNLS',
    icon: '/images/service-09.svg',
  },
  {
    id: 'lich',
    number: '10',
    title: 'Quản lý lịch nghiên cứu, lịch bệnh nhân và đầu việc hành chính',
    icon: '/images/service-10.svg',
  },
  {
    id: 'chat-luong',
    number: '11',
    title: 'Các hoạt động kiểm soát và đảm bảo chất lượng thuộc phạm vi SMO',
    icon: '/images/service-11.svg',
  },
  {
    id: 'ngoai-pham-vi',
    number: '12',
    title: 'Xác định các công việc không thuộc phạm vi SMO',
    description: 'Trách nhiệm của PI, nghiên cứu viên, Sponsor và CRO',
    icon: '/images/service-12.svg',
  },
];
