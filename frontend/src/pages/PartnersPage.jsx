// Trang Đối tác (Figma "TR01.4 · Đối tác", node 281:2645) — route /doi-tac.
// Frame "View all" (281:2846) rỗng và bản đồ cũ bị ẩn (281:2734) không làm.
import { useDocumentTitle } from '@core/hooks/useDocumentTitle.js';
import PartnersNetworkSection from '@modules/partners/views/PartnersNetworkSection.jsx';
import PartnersDirectorySection from '@modules/partners/views/PartnersDirectorySection.jsx';

export default function PartnersPage() {
  useDocumentTitle('Đối tác | MEDI-LINK');

  return (
    <>
      <PartnersNetworkSection />
      <PartnersDirectorySection />
    </>
  );
}
