// Đầu trang và chân trang: sửa ở trang quản trị (Danh mục → Header & Footer), mặc định trong core/config/site.js.
import { useMemo } from 'react';
import { brand, mainNav, headerCta, footerNav, footerLegal, contactInfo } from '@core/config/site.js';
import { useBlock } from './ContentProvider.jsx';

const withIds = (items, prefix) =>
  items.map((item, i) => ({
    ...item,
    id: `${prefix}-${i}`,
    ...(item.children ? { children: withIds(item.children, `${prefix}-${i}`) } : {}),
  }));

const part = (tone) => brand.nameParts.find((p) => p.tone === tone)?.text ?? '';

export const DEFAULT_BRAND = {
  logo: brand.logo,
  nameGreen: part('green'),
  nameGold: part('gold'),
  fullName: brand.name,
};
const DEFAULT_HEADER = { nav: withIds(mainNav, 'menu'), cta: headerCta };
const DEFAULT_FOOTER = {
  tagline: brand.tagline,
  navTitle: footerNav.title,
  links: withIds(footerNav.links, 'footer'),
  legalTitle: footerLegal.title,
  legalLinks: withIds(footerLegal.links, 'legal'),
  contactTitle: contactInfo.title,
};

const visible = (items = []) => items.filter((item) => !item.hidden);

export function useBrand() {
  return useBlock('layout', 'brand', DEFAULT_BRAND);
}

// Chỉ trả mục đang hiện. Mục còn mục con đang hiện → menu thả xuống; không thì là liên kết thường.
export function useHeader() {
  const { nav, cta } = useBlock('layout', 'header', DEFAULT_HEADER);
  return useMemo(() => {
    const items = visible(nav)
      .map((item) => ({ ...item, children: visible(item.children) }))
      .filter((item) => item.children.length > 0 || item.href);
    return { nav: items, cta: cta && !cta.hidden ? cta : null };
  }, [nav, cta]);
}

export function useFooter() {
  const data = useBlock('layout', 'footer', DEFAULT_FOOTER);
  return useMemo(() => ({ ...data, links: visible(data.links), legalLinks: visible(data.legalLinks) }), [data]);
}
