// Figma: "Header" (281:464)
import { useState } from 'react';
import { brand, mainNav, headerCta } from '@core/config/site.js';
import BrandLogo from '@core/ui/BrandLogo.jsx';
import SmartLink from '@core/ui/SmartLink.jsx';
import NavDropdown from './NavDropdown.jsx';

export default function Header() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <header className="ml-header sticky-top">
      <nav className="ml-header__bar navbar navbar-expand-lg" aria-label="Điều hướng chính">
        <SmartLink className="ml-header__brand navbar-brand" href="/" onClick={close} aria-label={brand.name}>
          <BrandLogo />
        </SmartLink>

        {/* Mobile/tablet: nút liên hệ luôn hiện trên thanh header, không cần mở menu. */}
        <SmartLink className="btn btn-ml ml-header__cta-mobile d-lg-none" href={headerCta.href} onClick={close}>
          {headerCta.shortLabel}
        </SmartLink>

        <button
          className="navbar-toggler"
          type="button"
          aria-controls="ml-main-nav"
          aria-expanded={open}
          aria-label={open ? 'Đóng menu' : 'Mở menu'}
          onClick={() => setOpen((v) => !v)}
        >
          <span className="navbar-toggler-icon" />
        </button>

        <div id="ml-main-nav" className={`collapse navbar-collapse${open ? ' show' : ''}`}>
          <ul className="ml-header__nav navbar-nav ms-auto">
            {mainNav.map((item) =>
              item.children ? (
                <NavDropdown key={item.label} item={item} onNavigate={close} />
              ) : (
                <li className="nav-item" key={item.label}>
                  <SmartLink className="nav-link" href={item.href} onClick={close}>
                    {item.label}
                  </SmartLink>
                </li>
              ),
            )}
          </ul>
          <SmartLink className="btn btn-ml ml-header__cta" href={headerCta.href} onClick={close}>
            {headerCta.label}
          </SmartLink>
        </div>
      </nav>
    </header>
  );
}
