// Figma: "Hero" trang Academy (281:2111) – dùng chung hero với trang Center.
import PageHero from '@core/ui/PageHero.jsx';
import { useAcademyHero } from '../controllers/useAcademy.js';
import './academy.scss';

export default function AcademyHeroSection() {
  return <PageHero {...useAcademyHero()} className="ml-page-hero--academy" />;
}
