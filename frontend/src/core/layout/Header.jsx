// Figma: "Header" (281:464); mobile/tablet < 992px: "Header" (423:242).
// Desktop: logo | menu | nút "Liên hệ hợp tác" trên một hàng.
// Mobile/tablet: hàng 1 = logo + nút "Liên hệ hợp tác", hàng 2 = menu nằm ngang (không có nút ☰).
// Hàng 2 là chính khối `navbar-collapse` (luôn hiện) được Bootstrap đẩy xuống dòng dưới 992px.
// Menu và nút lấy từ trang quản trị (useSiteLayout); nhiều mục quá thì menu xuống dòng.
import { useBrand, useHeader } from '@core/content/useSiteLayout.js';
import BrandLogo from '@core/ui/BrandLogo.jsx';
import SmartLink from '@core/ui/SmartLink.jsx';
import NavDropdown from './NavDropdown.jsx';

export default function Header() {
  const brand = useBrand();
  const { nav, cta } = useHeader();

  return (
    <header className="ml-header sticky-top">
      <nav className="ml-header__bar navbar navbar-expand-lg" aria-label="Điều hướng chính">
        <SmartLink className="ml-header__brand navbar-brand" href="/" aria-label={brand.fullName}>
          <BrandLogo />
        </SmartLink>

        {/* Mobile/tablet: nút liên hệ nằm cùng hàng với logo. */}
        {cta && (
          <SmartLink className="btn btn-ml ml-header__cta-mobile d-lg-none" href={cta.href}>
            {cta.label}
          </SmartLink>
        )}

        <div className="navbar-collapse ml-header__menu">
          <ul className="ml-header__nav navbar-nav ms-auto">
            {nav.map((item) =>
              item.children.length > 0 ? (
                <NavDropdown key={item.id} item={item} />
              ) : (
                <li className="nav-item" key={item.id}>
                  <SmartLink className="nav-link" href={item.href}>
                    {item.label}
                  </SmartLink>
                </li>
              ),
            )}
          </ul>
          {/* Desktop: nút liên hệ ở cuối hàng menu (ẩn dưới 992px, xem layout.scss). */}
          {cta && (
            <SmartLink className="btn btn-ml ml-header__cta" href={cta.href}>
              {cta.label}
            </SmartLink>
          )}
        </div>
      </nav>
    </header>
  );
}
