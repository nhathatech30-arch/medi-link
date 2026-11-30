// Figma: "Footer" (281:1267)
import SmartLink from '@core/ui/SmartLink.jsx';
import BrandLogo from '@core/ui/BrandLogo.jsx';
import { brand, footerNav, footerLegal, contactInfo, copyright } from '@core/config/site.js';

// Link có `hidden: true` trong site.js không hiện (dữ liệu vẫn giữ để mở lại sau).
function LinkList({ links }) {
  return (
    <ul className="ml-footer__list">
      {links.filter((link) => !link.hidden).map((link) => (
        <li key={link.label}>
          <SmartLink href={link.href}>{link.label}</SmartLink>
        </li>
      ))}
    </ul>
  );
}

export default function Footer() {
  return (
    <footer id="ve-medilink" className="ml-footer section-x">
      <div className="section-inner">
        <div className="ml-footer__row">
          <div className="ml-footer__brand">
            <SmartLink className="ml-footer__logo" href="/" aria-label={brand.fullName}>
              <BrandLogo tone="dark" />
            </SmartLink>
            <p className="ml-footer__tagline">{brand.tagline}</p>
          </div>

          <nav className="ml-footer__col ml-footer__nav" aria-label={footerNav.title}>
            <p className="ml-footer__title">{footerNav.title}</p>
            <LinkList links={footerNav.links} />
          </nav>

          <div className="ml-footer__col">
            {/* Figma mobile (423:1078) ẩn mục PHÁP LÝ trên điện thoại. */}
            <div className="ml-footer__legal">
              <p className="ml-footer__title">{footerLegal.title}</p>
              <LinkList links={footerLegal.links} />
            </div>

            <p className="ml-footer__title ml-footer__title--spaced">{contactInfo.title}</p>
            <address className="ml-footer__list ml-footer__contact">
              <span>{contactInfo.company}</span>
              <span>Mã số thuế: {contactInfo.taxCode}</span>
              <span>
                Điện thoại: <a href={contactInfo.phone.href}>{contactInfo.phone.label}</a>
              </span>
              <span>
                Email: <a href={contactInfo.email.href}>{contactInfo.email.label}</a>
              </span>
            </address>
          </div>
        </div>

        <hr className="ml-footer__rule" />
        <p className="ml-footer__copy">{copyright}</p>
      </div>
    </footer>
  );
}
