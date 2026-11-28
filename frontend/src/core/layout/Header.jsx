// Figma: "Header" (281:464)
import { useState } from 'react';
import { brand, mainNav, headerCta } from '@core/config/site.js';
import NavDropdown from './NavDropdown.jsx';

export default function Header() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <header className="ml-header sticky-top">
      <nav className="ml-header__bar navbar navbar-expand-lg" aria-label="Điều hướng chính">
        <a className="ml-header__brand navbar-brand" href="#top" onClick={close} aria-label={brand.name}>
          <span className="ml-header__logo">
            <img src={brand.logo} alt="" width="52" height="52" />
          </span>
          <span className="ml-header__wordmark">
            {brand.nameParts.map((part) => (
              <span key={part.text} className={part.tone ? `is-${part.tone}` : undefined}>
                {part.text}
              </span>
            ))}
          </span>
        </a>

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
                  <a className="nav-link" href={item.href} onClick={close}>
                    {item.label}
                  </a>
                </li>
              ),
            )}
          </ul>
          <a className="btn btn-ml ml-header__cta" href={headerCta.href} onClick={close}>
            {headerCta.label}
          </a>
        </div>
      </nav>
    </header>
  );
}
