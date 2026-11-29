// M – nội dung trang Academy (Figma "TR02 · Academy", 281:2099).
// Các frame bị ẩn trong Figma ("Ba cấp độ đào tạo" 281:2161, băng CTA 281:2190) chưa làm.
import { contactLink } from '@core/config/site.js';

// Hero (281:2111) – ribbon nền giống hệt trang Center nên dùng chung file.
export const academyHero = {
  title: [{ text: 'Academy – Nhà máy đào tạo CRC cho mạng lưới nghiên cứu lâm sàng' }],
  description:
    'Chuẩn hoá năng lực CRC, nhân sự site và nghiên cứu viên theo ICH-GCP, góp phần giải quyết bài toán thiếu CRC có kinh nghiệm tại Việt Nam.',
  // Mở trang Liên hệ, chọn sẵn chủ đề "Academy".
  cta: { label: 'Đăng ký tư vấn', href: contactLink('academy') },
  background: '/images/center-hero-ribbon.svg',
};

// "Academy đào tạo những gì?" (281:2140) – nền ảnh lab giống section dịch vụ trang Center.
export const curriculumSection = {
  title: 'Academy đào tạo những gì?',
  description:
    'Từ chuẩn hoá năng lực CRC trong SMO đến xây dựng nguồn nhân lực cho cả mạng lưới nghiên cứu lâm sàng.',
  background: '/images/services-bg.webp',
};

// Mỗi nhóm là một hàng thẻ. `variant`: 'dark' = thẻ nền xanh đậm, 'light' = thẻ trắng viền xanh.
// `columns`: số cột trên desktop. `description` của nhóm không bắt buộc.
export const curriculumGroups = [
  {
    id: 'muc-tieu', // 304:254
    title: 'Mục tiêu của Academy',
    variant: 'dark',
    columns: 3,
    items: [
      {
        id: 'chuan-hoa',
        label: '01',
        title: 'Chuẩn hoá năng lực',
        description: 'Chuẩn hoá năng lực CRC và nhân sự nội bộ SMO, đáp ứng yêu cầu pháp lý và GCP.',
      },
      {
        id: 'nguon-nhan-luc',
        label: '02',
        title: 'Xây nguồn nhân lực CRC',
        description:
          'Tạo nguồn CRC cho toàn mạng lưới, giải quyết bài toán thiếu CRC có kinh nghiệm tại Việt Nam.',
      },
      {
        id: 'dai-han',
        label: '03',
        title: 'Phát triển dài hạn',
        description: 'Về lâu dài, hình thành dòng doanh thu phụ từ đào tạo thương mại.',
      },
    ],
  },
  {
    id: 'doi-tuong', // 304:269
    title: 'Đối tượng đào tạo',
    description: 'Ưu tiên theo thứ tự, phục vụ vận hành trước rồi mở rộng dần.',
    variant: 'light',
    columns: 4,
    items: [
      {
        id: 'crc-smo',
        label: 'ƯU TIÊN 1',
        title: 'CRC và nhân sự SMO',
        description: 'Lực lượng vận hành nòng cốt, bắt buộc phải được đào tạo.',
      },
      {
        id: 'site-doi-tac',
        label: 'ƯU TIÊN 2',
        title: 'Nhân sự site đối tác',
        description: 'Tăng gắn kết và đồng bộ cách làm trong mạng lưới.',
      },
      {
        id: 'bac-si',
        label: 'ƯU TIÊN 3',
        title: 'Bác sĩ, nghiên cứu viên',
        description: 'Đào tạo GCP căn bản và xây dựng quan hệ chuyên môn.',
      },
      {
        id: 'ngoai-mang-luoi',
        label: 'ƯU TIÊN 4',
        title: 'Ngoài mạng lưới',
        description: 'Mở rộng ở giai đoạn sau, khi Academy đã có uy tín.',
      },
    ],
  },
  {
    id: 'chuong-trinh', // 304:289
    title: 'Khung chương trình',
    description: 'Nội dung cụ thể được thống nhất theo đối tượng học và nhu cầu của từng đơn vị.',
    variant: 'light',
    columns: 4,
    items: [
      {
        id: 'gcp',
        label: '01',
        title: 'GCP căn bản và nâng cao',
        description: 'Nền tảng ICH-GCP và cách áp dụng trong tình huống thực tế tại site.',
      },
      {
        id: 'ky-nang-crc',
        label: '02',
        title: 'Kỹ năng CRC',
        description: 'Quản lý hồ sơ, phiếu ưng thuận (ICF), xử lý query, chuẩn bị monitoring.',
      },
      {
        id: 'van-hanh-site',
        label: '03',
        title: 'Vận hành nghiên cứu tại site',
        description: 'Quy trình triển khai nghiên cứu theo SOP của mạng lưới.',
      },
      {
        id: 'an-toan-du-lieu',
        label: '04',
        title: 'An toàn dữ liệu',
        description: 'Bảo mật thông tin và dữ liệu cá nhân của người tham gia nghiên cứu.',
      },
    ],
  },
  {
    id: 'lo-trinh', // 304:309
    title: 'Lộ trình và giấy xác nhận',
    variant: 'light',
    columns: 3,
    items: [
      {
        id: 'giai-doan-1',
        label: 'GIAI ĐOẠN 1',
        title: 'Đào tạo nội bộ và mạng lưới',
        description: 'Phục vụ CRC nội bộ và site đối tác; miễn phí hoặc trợ giá để xây nền nhân lực.',
      },
      {
        id: 'giai-doan-2',
        label: 'GIAI ĐOẠN 2',
        title: 'Mở rộng thương mại',
        description:
          'Sau khi có uy tín và case study, mở đào tạo ra thị trường; thu phí với khoá nâng cao, chuyên sâu.',
      },
      {
        id: 'xac-nhan',
        label: 'XÁC NHẬN',
        title: 'Giấy xác nhận hoàn thành',
        description:
          'Academy cấp giấy xác nhận hoàn thành khoá đào tạo nội bộ; chứng nhận GCP hợp lệ được cấp qua đơn vị đào tạo GCP được công nhận.',
      },
    ],
  },
];
