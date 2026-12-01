// C – cung cấp dữ liệu cho view của module about.
import { useBlock } from '@core/content/ContentProvider.jsx';
import { hero, whoWeAre } from '../models/about.model.js';

export function useHero() {
  return useBlock('home', 'hero', hero);
}

export function useWhoWeAre() {
  return useBlock('home', 'whoWeAre', whoWeAre);
}
