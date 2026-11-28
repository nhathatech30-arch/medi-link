// C – dữ liệu cho section Đội ngũ chuyên gia.
import { expertsSection, experts } from '../models/experts.model.js';

export function useExperts() {
  return { ...expertsSection, items: experts };
}
