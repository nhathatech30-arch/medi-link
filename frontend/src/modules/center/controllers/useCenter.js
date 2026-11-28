// C – dữ liệu cho các section của trang Center (SMO).
import { centerHero, servicesSection, services } from '../models/center.model.js';

export function useCenterHero() {
  return centerHero;
}

export function useServices() {
  return { section: servicesSection, services };
}
