// C – dữ liệu cho các section của trang Center (SMO).
import { useBlock } from '@core/content/ContentProvider.jsx';
import { centerHero, servicesSection, services } from '../models/center.model.js';

const servicesBlock = { ...servicesSection, items: services };

export function useCenterHero() {
  return useBlock('center', 'hero', centerHero);
}

export function useServices() {
  const section = useBlock('center', 'services', servicesBlock);
  // Số thứ tự trên thẻ theo vị trí trong danh sách.
  const numbered = section.items.map((s, i) => ({ ...s, number: String(i + 1).padStart(2, '0') }));
  return { section, services: numbered };
}
