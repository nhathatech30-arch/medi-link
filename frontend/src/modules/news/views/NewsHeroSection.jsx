// Figma "Hero" (532:377) — dùng component chung core/ui/PageHero, có thêm breadcrumb.
import PageHero from '@core/ui/PageHero.jsx';
import { newsHero } from '../models/news.model.js';
import './news.scss';

export default function NewsHeroSection() {
  return <PageHero {...newsHero} className="ml-page-hero--news" />;
}
