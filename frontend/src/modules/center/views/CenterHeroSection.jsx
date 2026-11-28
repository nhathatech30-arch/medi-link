// Figma: "Hero" trang Center (281:1827) – tiêu đề, mô tả và nút báo giá trên nền ribbon.
import PageHero from '@core/ui/PageHero.jsx';
import { useCenterHero } from '../controllers/useCenter.js';

export default function CenterHeroSection() {
  return <PageHero {...useCenterHero()} />;
}
