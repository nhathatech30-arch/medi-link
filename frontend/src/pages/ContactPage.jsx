// Trang Liên hệ (Figma "Trang liên hệ", node 281:2372) — route /lien-he.
// Mọi nút liên hệ trên site (header, footer, "Yêu cầu báo giá", "Đăng ký tư vấn") dẫn tới đây;
// `?chu-de=<id>` chọn sẵn chủ đề trong form. Các frame bị ẩn trong Figma không làm.
import { useDocumentTitle } from '@core/hooks/useDocumentTitle.js';
import { useContactPage } from '@modules/contact/controllers/useContactPage.js';
import ContactIntroSection from '@modules/contact/views/ContactIntroSection.jsx';
import ContactFormSection from '@modules/contact/views/ContactFormSection.jsx';
import ContactInfoSection from '@modules/contact/views/ContactInfoSection.jsx';
import '@modules/contact/views/contactPage.scss';

export default function ContactPage() {
  useDocumentTitle('Liên hệ | MEDI-LINK');
  const { intro, infoCards, ...form } = useContactPage();

  return (
    <>
      <ContactIntroSection intro={intro} />
      <ContactFormSection {...form} />
      <ContactInfoSection cards={infoCards} />
    </>
  );
}
