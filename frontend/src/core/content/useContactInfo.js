// Thông tin công ty dùng chung cho chân trang và trang Liên hệ
// (sửa ở trang quản trị: Liên hệ → Thông tin công ty).
import { useMemo } from 'react';
import { contactInfo, copyright } from '@core/config/site.js';
import { useBlock } from './ContentProvider.jsx';

const FALLBACK = {
  company: contactInfo.company,
  taxCode: contactInfo.taxCode,
  phone: contactInfo.phone.label,
  email: contactInfo.email.label,
  address: contactInfo.address,
  copyright,
};

// "0901 141 599" → tel:+84901141599
function telHref(label) {
  const digits = label.replace(/[^\d+]/g, '');
  return `tel:${digits.startsWith('0') ? `+84${digits.slice(1)}` : digits}`;
}

export function useContactInfo() {
  const data = useBlock('contact', 'company', FALLBACK);
  return useMemo(
    () => ({
      title: contactInfo.title,
      company: data.company,
      taxCode: data.taxCode,
      phone: { label: data.phone, href: telHref(data.phone) },
      email: { label: data.email, href: `mailto:${data.email}` },
      address: data.address,
      copyright: data.copyright,
    }),
    [data],
  );
}
