// C – dữ liệu cho các section của trang Về MEDI-LINK.
import { useBlock } from '@core/content/ContentProvider.jsx';
import { aboutHero, founderQuote, missionVision } from '../models/aboutPage.model.js';

const missionVisionBlock = { items: missionVision };

export function useAboutHero() {
  return useBlock('about', 'hero', aboutHero);
}

export function useFounderQuote() {
  return useBlock('about', 'quote', founderQuote);
}

export function useMissionVision() {
  return useBlock('about', 'missionVision', missionVisionBlock).items;
}
