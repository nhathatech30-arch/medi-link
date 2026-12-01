// C – form liên hệ ở cuối trang chủ: chữ lấy từ trang quản trị, luật kiểm tra giữ trong model.
import { useMemo } from 'react';
import { useBlock } from '@core/content/ContentProvider.jsx';
import { contactSection, contactFields } from '../models/contact.model.js';
import { useContactForm } from './useContactForm.js';

export function useHomeContact() {
  const section = useBlock('home', 'contactForm', contactSection);
  const fields = useMemo(
    () => contactFields.map((f) => ({ ...f, ...section.fieldText?.[f.name] })),
    [section],
  );
  const form = useContactForm({ fields, idPrefix: 'contact', source: 'home' });
  return { section, fields, ...form };
}
