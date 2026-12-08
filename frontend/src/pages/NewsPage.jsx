// Trang "Tin tức" (Figma "TR01.1 · Danh sách tin tức MediLink", node 532:365) — route /tin-tuc.
import { useDocumentTitle } from '@core/hooks/useDocumentTitle.js';
import NewsHeroSection from '@modules/news/views/NewsHeroSection.jsx';
import NewsSection from '@modules/news/views/NewsSection.jsx';

export default function NewsPage() {
  useDocumentTitle('Tin tức | MEDI-LINK');

  return (
    <>
      <NewsHeroSection />
      <NewsSection />
    </>
  );
}
