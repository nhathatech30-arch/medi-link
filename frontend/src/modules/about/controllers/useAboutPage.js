// C – dữ liệu cho các section của trang Về MEDI-LINK.
import { aboutHero, founderQuote, missionVision } from '../models/aboutPage.model.js';

export function useAboutHero() {
  return aboutHero;
}

export function useFounderQuote() {
  return founderQuote;
}

export function useMissionVision() {
  return missionVision;
}
