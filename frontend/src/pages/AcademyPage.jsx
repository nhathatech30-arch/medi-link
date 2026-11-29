// Trang Academy (Figma "TR02 · Academy", node 281:2099) — route /academy.
// Ghép view của các module theo thứ tự thiết kế; các frame bị ẩn trong Figma (Ba cấp độ đào tạo, băng CTA) chưa làm.
// Nút "Đăng ký tư vấn" mở trang Liên hệ (/lien-he?chu-de=academy), không gắn form ở trang này.
import { useDocumentTitle } from '@core/hooks/useDocumentTitle.js';
import AcademyHeroSection from '@modules/academy/views/AcademyHeroSection.jsx';
import CurriculumSection from '@modules/academy/views/CurriculumSection.jsx';

export default function AcademyPage() {
  useDocumentTitle('Academy – Đào tạo CRC | MEDI-LINK');

  return (
    <>
      <AcademyHeroSection />
      <CurriculumSection />
    </>
  );
}
