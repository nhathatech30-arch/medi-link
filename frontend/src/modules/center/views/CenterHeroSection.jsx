// Figma: "Hero" trang Center (281:1827) – tiêu đề, mô tả và nút báo giá trên nền ribbon.
import PageHero from '@core/ui/PageHero.jsx';
import { useCenterHero } from '../controllers/useCenter.js';

export default function CenterHeroSection() {
  // `ml-page-hero--center`: chỉnh riêng bản điện thoại theo Figma mobile (423:1350), xem center.scss.
  return <PageHero {...useCenterHero()} className="ml-page-hero--center" />;
}
