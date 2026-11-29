// Liên kết dùng chung cho mọi trang:
// - http(s)://… → <a> mở tab mới (website ngoài, ví dụ OncoHub)
// - '#', mailto:, tel: → <a> thường
// - đường dẫn nội bộ ('/', '/ve-medi-link', '/lien-he?chu-de=smo') → <Link> của react-router, không tải lại trang.
// Mục trỏ tới trang đang xem (không có #) được gắn aria-current="page".
import { Link, useLocation } from 'react-router-dom';
import { linkProps } from './linkProps.js';

export default function SmartLink({ href, children, ...rest }) {
  const { pathname } = useLocation();

  if (!href || !href.startsWith('/')) {
    return (
      <a {...linkProps(href)} {...rest}>
        {children}
      </a>
    );
  }

  const isCurrentPage = !href.includes('#') && href === pathname;
  return (
    <Link to={href} aria-current={isCurrentPage ? 'page' : undefined} {...rest}>
      {children}
    </Link>
  );
}
