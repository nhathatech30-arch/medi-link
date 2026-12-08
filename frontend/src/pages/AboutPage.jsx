// Trang "Về MEDI-LINK" (Figma "TR01.2 · Về MEDI - LINK", node 281:1299) — route /ve-medi-link.
// Ghép view của các module theo thứ tự thiết kế; các frame bị ẩn trong Figma chưa làm.
import { useDocumentTitle } from '@core/hooks/useDocumentTitle.js';
import AboutHeroSection from '@modules/about/views/AboutHeroSection.jsx';
import FounderQuoteSection from '@modules/about/views/FounderQuoteSection.jsx';
import MissionVisionSection from '@modules/about/views/MissionVisionSection.jsx';
import FeaturedVideoSection from '@modules/media/views/FeaturedVideoSection.jsx';
import ExpertsSection from '@modules/experts/views/ExpertsSection.jsx';
import HubSpokeSection from '@modules/network/views/HubSpokeSection.jsx';
import EventsSection from '@modules/events/views/EventsSection.jsx';

export default function AboutPage() {
  useDocumentTitle('Về MEDI-LINK – Hỗ trợ nghiên cứu lâm sàng ung thư');

  return (
    <>
      <AboutHeroSection />
      <FounderQuoteSection />
      <MissionVisionSection />
      <FeaturedVideoSection source="about" spaced />
      <ExpertsSection />
      <HubSpokeSection />
      <EventsSection page="about" compact limit={4} moreHref="/tin-tuc" />
    </>
  );
}
