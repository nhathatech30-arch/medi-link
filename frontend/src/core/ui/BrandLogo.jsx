// Logo MEDI-LINK dùng chung cho Header và Footer: hoa sen + chữ "Medi-Link" 2 màu (Figma 281:465).
// `tone="dark"` dùng trên nền tối (Footer).
import { brand } from '@core/config/site.js';
import './brandLogo.scss';

export default function BrandLogo({ tone = 'light' }) {
  return (
    <span className={`ml-logo ml-logo--${tone}`}>
      <span className="ml-logo__mark">
        <img src={brand.logo} alt="" width="52" height="52" />
      </span>
      <span className="ml-logo__wordmark">
        {brand.nameParts.map((part) => (
          <span key={part.text} className={part.tone ? `is-${part.tone}` : undefined}>
            {part.text}
          </span>
        ))}
      </span>
    </span>
  );
}
