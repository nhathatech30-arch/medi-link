// Trang chủ TR01 (Figma "TR01 · Trang chủ", node 281:463, page "Medilink") — ghép view của các module theo thứ tự thiết kế.
// Chỉ gồm các section đang hiển thị trong Figma; các frame bị ẩn (Tin tức, Kiến thức, Chuyên gia, Dịch vụ…) chưa làm.
import HeroSection from '@modules/about/views/HeroSection.jsx';
import WhoWeAreSection from '@modules/about/views/WhoWeAreSection.jsx';
import FeaturedVideoSection from '@modules/media/views/FeaturedVideoSection.jsx';
import EventsSection from '@modules/events/views/EventsSection.jsx';
import PillarsSection from '@modules/pillars/views/PillarsSection.jsx';
import HubSpokeSection from '@modules/network/views/HubSpokeSection.jsx';
import ContactSection from '@modules/contact/views/ContactSection.jsx';

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <FeaturedVideoSection />
      <EventsSection limit={4} moreHref="/tin-tuc" />
      <WhoWeAreSection />
      <PillarsSection />
      <HubSpokeSection />
      <ContactSection />
    </>
  );
}
