// Logo dùng chung cho Header và Footer: biểu tượng + chữ 2 màu (Figma 281:465).
// `tone="dark"` dùng trên nền tối (Footer).
import { DEFAULT_BRAND, useBrand } from '@core/content/useSiteLayout.js';
import './brandLogo.scss';

export default function BrandLogo({ tone = 'light' }) {
  const brand = useBrand();
  // Ảnh hoa sen gốc cần cắt theo Figma; logo tải lên hiện trọn trong ô vuông.
  const custom = brand.logo !== DEFAULT_BRAND.logo;

  return (
    <span className={`ml-logo ml-logo--${tone}`}>
      <span className={`ml-logo__mark${custom ? ' ml-logo__mark--custom' : ''}`}>
        <img src={brand.logo} alt="" width="52" height="52" />
      </span>
      <span className="ml-logo__wordmark">
        <span className="is-green">{brand.nameGreen}</span>
        {brand.nameGold && <span className="is-gold">{brand.nameGold}</span>}
      </span>
    </span>
  );
}
