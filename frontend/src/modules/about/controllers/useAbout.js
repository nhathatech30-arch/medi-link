// C – cung cấp dữ liệu cho view của module about.
import { hero, whoWeAre } from '../models/about.model.js';

export function useHero() {
  return hero;
}

export function useWhoWeAre() {
  return whoWeAre;
}
