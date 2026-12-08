// Figma "Hero" (532:377) — dùng component chung core/ui/PageHero, có thêm breadcrumb.
import PageHero from '@core/ui/PageHero.jsx';
import { useNewsHero } from '../controllers/useNews.js';
import './news.scss';

export default function NewsHeroSection() {
  return <PageHero {...useNewsHero()} className="ml-page-hero--news" />;
}
