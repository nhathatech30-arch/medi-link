// Figma: "Footer" (281:1267). Nội dung sửa ở trang quản trị (Danh mục → Header & Footer).
import SmartLink from '@core/ui/SmartLink.jsx';
import BrandLogo from '@core/ui/BrandLogo.jsx';
import { useContactInfo } from '@core/content/useContactInfo.js';
import { useBrand, useFooter } from '@core/content/useSiteLayout.js';

function LinkList({ links }) {
  return (
    <ul className="ml-footer__list">
      {links.map((link) => (
        <li key={link.id}>
          <SmartLink href={link.href}>{link.label}</SmartLink>
        </li>
      ))}
    </ul>
  );
}

export default function Footer() {
  const brand = useBrand();
  const footer = useFooter();
  const contactInfo = useContactInfo();

  return (
    <footer id="ve-medilink" className="ml-footer section-x">
      <div className="section-inner">
        <div className="ml-footer__row">
          <div className="ml-footer__brand">
            <SmartLink className="ml-footer__logo" href="/" aria-label={brand.fullName}>
              <BrandLogo tone="dark" />
            </SmartLink>
            <p className="ml-footer__tagline">{footer.tagline}</p>
          </div>

          <nav className="ml-footer__col ml-footer__nav" aria-label={footer.navTitle}>
            {footer.links.length > 0 && (
              <>
                <p className="ml-footer__title">{footer.navTitle}</p>
                <LinkList links={footer.links} />
              </>
            )}
          </nav>

          <div className="ml-footer__col">
            {/* Figma mobile (423:1078) ẩn mục PHÁP LÝ trên điện thoại. */}
            {footer.legalLinks.length > 0 && (
              <div className="ml-footer__legal">
                <p className="ml-footer__title">{footer.legalTitle}</p>
                <LinkList links={footer.legalLinks} />
              </div>
            )}

            <p
              className={`ml-footer__title${footer.legalLinks.length > 0 ? ' ml-footer__title--spaced' : ''}`}
            >
              {footer.contactTitle}
            </p>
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
        <p className="ml-footer__copy">{contactInfo.copyright}</p>
      </div>
    </footer>
  );
}
