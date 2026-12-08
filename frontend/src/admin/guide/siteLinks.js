// Danh sách đường dẫn của website: dùng cho trang "Đường dẫn các trang" và gợi ý khi nhập liên kết.
// Thêm route (App.jsx, AdminApp.jsx) hoặc đổi id của section thì sửa ở đây.
// `edit`: trang quản trị sửa được nội dung của đường dẫn đó.
import { ONCOHUB_URL } from '@core/config/site.js';

const edit = (page) => `/quan-tri/trang/${page}`;

export const WEBSITE_LINK_GROUPS = [
  {
    title: 'Các trang trên website',
    links: [
      { path: '/', name: 'Trang chủ', edit: edit('home') },
      { path: '/ve-medi-link', name: 'Về MEDI-LINK', edit: edit('about') },
      { path: '/center', name: 'Center (SMO)', edit: edit('center') },
      { path: '/academy', name: 'Academy', note: 'Nội dung trang này chưa sửa được ở trang quản trị.' },
      { path: '/doi-tac', name: 'Đối tác', edit: edit('partners') },
      { path: '/lien-he', name: 'Liên hệ', edit: edit('contact') },
      { path: '/tin-tuc', name: 'Tin tức', edit: edit('news') },
    ],
  },
  {
    title: 'Đi thẳng tới một phần của trang',
    hint: 'Mở trang rồi tự cuộn tới đúng phần. Phần không có nội dung thì chỉ mở trang.',
    links: [
      { path: '/#su-kien', name: 'Trang chủ › Sự kiện', edit: '/quan-tri/su-kien' },
      { path: '/#gioi-thieu', name: 'Trang chủ › Về chúng tôi', edit: edit('home') },
      { path: '/#doi-tac', name: 'Trang chủ › Mạng lưới Hub – Spoke' },
      { path: '/#lien-he', name: 'Trang chủ › Form liên hệ', edit: edit('home') },
      { path: '/ve-medi-link#su-menh-tam-nhin', name: 'Về MEDI-LINK › Sứ mệnh, tầm nhìn', edit: edit('about') },
      { path: '/ve-medi-link#chuyen-gia', name: 'Về MEDI-LINK › Chuyên gia', edit: edit('about') },
      { path: '/ve-medi-link#su-kien', name: 'Về MEDI-LINK › Sự kiện', edit: '/quan-tri/su-kien?trang=about' },
      { path: '/center#dich-vu', name: 'Center › Dịch vụ', edit: edit('center') },
      { path: '/academy#dao-tao', name: 'Academy › Chương trình đào tạo' },
      { path: '/doi-tac#mang-luoi', name: 'Đối tác › Giới thiệu mạng lưới', edit: edit('partners') },
      { path: '/doi-tac#ban-do', name: 'Đối tác › Bản đồ', edit: edit('partners') },
      { path: '/doi-tac#danh-sach', name: 'Đối tác › Danh sách đối tác', edit: edit('partners') },
      { path: '/lien-he#gui-yeu-cau', name: 'Liên hệ › Form gửi yêu cầu', edit: edit('contact') },
      {
        path: '/lien-he?chu-de=smo',
        name: 'Liên hệ, chọn sẵn một chủ đề',
        note: 'Thay "smo" bằng mã chủ đề khai báo trong form của trang Liên hệ.',
        edit: edit('contact'),
      },
    ],
  },
  {
    title: 'Website bên ngoài',
    links: [{ path: ONCOHUB_URL, name: 'ONCOHUB (cộng đồng, website riêng)' }],
  },
];

export const ADMIN_LINK_GROUP = {
  title: 'Trang quản trị',
  hint: 'Phải đăng nhập (trừ trang đăng nhập và quên mật khẩu). Không đặt các link này lên website.',
  links: [
    { path: '/quan-tri/dang-nhap', name: 'Đăng nhập' },
    { path: '/quan-tri/quen-mat-khau', name: 'Quên mật khẩu' },
    { path: edit('home'), name: 'Trang chủ' },
    { path: edit('about'), name: 'Về MEDI-LINK' },
    { path: edit('center'), name: 'SMO' },
    { path: edit('partners'), name: 'Đối tác' },
    { path: edit('contact'), name: 'Liên hệ và yêu cầu của khách' },
    { path: edit('news'), name: 'Tin tức' },
    { path: edit('layout'), name: 'Header & Footer' },
    { path: '/quan-tri/su-kien', name: 'Sự kiện' },
    { path: '/quan-tri/video', name: 'Video' },
    { path: '/quan-tri/duong-dan', name: 'Đường dẫn các trang' },
    { path: '/quan-tri/quy-dinh', name: 'Quy định nội dung' },
    { path: '/quan-tri/tai-khoan', name: 'Tài khoản', adminOnly: true },
    { path: '/quan-tri/tai-khoan-cua-toi', name: 'Tài khoản của tôi' },
  ],
};
