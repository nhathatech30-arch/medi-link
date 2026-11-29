// C – trang Liên hệ: form (dùng chung useContactForm) + chọn sẵn chủ đề theo link `?chu-de=<id>`.
// Ví dụ nút "Yêu cầu báo giá" (Center) → /lien-he?chu-de=smo → chip "Dịch vụ SMO" được chọn.
import { useEffect, useMemo, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useContactForm } from './useContactForm.js';
import {
  contactIntro,
  contactForm,
  contactTopics,
  contactPageFields,
  contactInfoCards,
} from '../models/contactPage.model.js';

export const CONTACT_PAGE_ID_PREFIX = 'lien-he';

const topicFromParam = (value) => (contactTopics.some((t) => t.id === value) ? value : '');

export function useContactPage() {
  const [searchParams] = useSearchParams();
  const presetTopic = topicFromParam(searchParams.get('chu-de'));
  const initialValues = useMemo(() => ({ topic: presetTopic }), [presetTopic]);

  const form = useContactForm({
    fields: contactPageFields,
    idPrefix: CONTACT_PAGE_ID_PREFIX,
    source: 'contact-page',
    initialValues,
  });

  // Đang ở trang mà bấm một nút liên hệ khác có chủ đề → đổi chip theo (link không có chủ đề thì giữ lựa chọn hiện tại).
  const { setValue } = form;
  const firstRender = useRef(true);
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    if (presetTopic) setValue('topic', presetTopic);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [presetTopic]);

  const hasErrors = Object.values(form.errors).some(Boolean);

  return {
    intro: contactIntro,
    content: contactForm,
    fields: contactPageFields,
    infoCards: contactInfoCards,
    hasErrors,
    sendAnother: () => form.reset({ topic: presetTopic }),
    ...form,
  };
}
