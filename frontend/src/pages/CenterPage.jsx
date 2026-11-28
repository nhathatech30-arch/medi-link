// Trang Center (SMO) (Figma "TR02 · Center", node 281:1815) — route /center.
// Ghép view của các module theo thứ tự thiết kế; các frame bị ẩn trong Figma (Ba gói dịch vụ, băng CTA) chưa làm.
import { useDocumentTitle } from '@core/hooks/useDocumentTitle.js';
import CenterHeroSection from '@modules/center/views/CenterHeroSection.jsx';
import ServicesSection from '@modules/center/views/ServicesSection.jsx';
import ContactSection from '@modules/contact/views/ContactSection.jsx';

export default function CenterPage() {
  useDocumentTitle('Center (SMO) – Dịch vụ SMO | MEDI-LINK');

  return (
    <>
      <CenterHeroSection />
      <ServicesSection />
      <ContactSection />
    </>
  );
}
