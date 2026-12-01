// C – dữ liệu cho section Đội ngũ chuyên gia.
import { useBlock } from '@core/content/ContentProvider.jsx';
import { expertsSection, experts } from '../models/experts.model.js';

const expertsBlock = { ...expertsSection, items: experts };

export function useExperts() {
  return useBlock('about', 'experts', expertsBlock);
}
