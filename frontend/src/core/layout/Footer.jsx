// Figma: "Footer" (281:1267)
import { linkProps } from '@core/ui/linkProps.js';
import { brand, footerNav, footerLegal, contactInfo, copyright } from '@core/config/site.js';

function LinkList({ links }) {
  return (
    <ul className="ml-footer__list">
      {links.map((link) => (
        <li key={link.label}>
          <a {...linkProps(link.href)}>{link.label}</a>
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
            <span className="ml-footer__logo">
              <img src={brand.logo} alt="" width="64" height="64" />
            </span>
            <p className="ml-footer__name">{brand.fullName}</p>
            <p className="ml-footer__tagline">{brand.tagline}</p>
          </div>

          <nav className="ml-footer__col" aria-label={footerNav.title}>
            <p className="ml-footer__title">{footerNav.title}</p>
            <LinkList links={footerNav.links} />
          </nav>

          <div className="ml-footer__col">
            <p className="ml-footer__title">{footerLegal.title}</p>
            <LinkList links={footerLegal.links} />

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
