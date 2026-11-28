// C – dữ liệu cho các section của trang Academy.
import { academyHero, curriculumSection, curriculumGroups } from '../models/academy.model.js';

export function useAcademyHero() {
  return academyHero;
}

export function useCurriculum() {
  return { section: curriculumSection, groups: curriculumGroups };
}
