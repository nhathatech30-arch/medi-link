// C – dữ liệu cho section Hub – Spoke (dùng chung cho Trang chủ và Về MEDI-LINK).
import { useBlock } from '@core/content/ContentProvider.jsx';
import { hubSpoke } from '../models/network.model.js';

export function useHubSpoke() {
  return useBlock('about', 'hubSpoke', hubSpoke);
}
