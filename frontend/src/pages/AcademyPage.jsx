// Trang Academy (Figma "TR02 · Academy", node 281:2099) — route /academy.
// Ghép view của các module theo thứ tự thiết kế; các frame bị ẩn trong Figma (Ba cấp độ đào tạo, băng CTA) chưa làm.
// Form liên hệ (ẩn trong frame) vẫn gắn ở cuối để nút "Đăng ký tư vấn" cuộn tới, giống trang Center.
import { useDocumentTitle } from '@core/hooks/useDocumentTitle.js';
import AcademyHeroSection from '@modules/academy/views/AcademyHeroSection.jsx';
import CurriculumSection from '@modules/academy/views/CurriculumSection.jsx';
import ContactSection from '@modules/contact/views/ContactSection.jsx';

export default function AcademyPage() {
  useDocumentTitle('Academy – Đào tạo CRC | MEDI-LINK');

  return (
    <>
      <AcademyHeroSection />
      <CurriculumSection />
      <ContactSection />
    </>
  );
}
