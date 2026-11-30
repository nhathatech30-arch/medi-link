// C – trang Liên hệ: form (dùng chung useContactForm) + chọn sẵn chủ đề theo link `?chu-de=<id>`.
// Ví dụ nút "Yêu cầu báo giá" (Center) → /lien-he?chu-de=smo → chip "Dịch vụ SMO" được chọn.
import { useEffect, useMemo, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useBlock } from '@core/content/ContentProvider.jsx';
import { useContactInfo } from '@core/content/useContactInfo.js';
import { useContactForm } from './useContactForm.js';
import {
  contactIntro,
  contactForm,
  contactTopics,
  contactPageFields,
  buildContactInfoCards,
} from '../models/contactPage.model.js';

export const CONTACT_PAGE_ID_PREFIX = 'lien-he';

const topicsBlock = { items: contactTopics };

export function useContactPage() {
  const intro = useBlock('contact', 'intro', contactIntro);
  const content = useBlock('contact', 'form', contactForm);
  const topics = useBlock('contact', 'topics', topicsBlock).items;
  const info = useContactInfo();
  const infoCards = useMemo(() => buildContactInfoCards(info), [info]);

  const fields = useMemo(
    () =>
      contactPageFields.map((f) => ({
        ...f,
        ...content.fieldText?.[f.name],
        ...(f.type === 'choice' ? { options: topics } : {}),
      })),
    [content, topics],
  );

  const [searchParams] = useSearchParams();
  const wanted = searchParams.get('chu-de');
  const presetTopic = topics.some((t) => t.id === wanted) ? wanted : '';
  const initialValues = useMemo(() => ({ topic: presetTopic }), [presetTopic]);

  const form = useContactForm({
    fields,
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
    intro,
    content,
    fields,
    infoCards,
    hasErrors,
    sendAnother: () => form.reset({ topic: presetTopic }),
    ...form,
  };
}
