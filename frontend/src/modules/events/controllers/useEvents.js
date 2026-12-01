// C – dữ liệu cho section sự kiện. `page`: 'home' | 'about' — mỗi trang có danh sách và thứ tự riêng.
import { usePageData } from '@core/content/ContentProvider.jsx';
import { eventsSection, events } from '../models/events.model.js';

export function useEvents(page) {
  const remote = usePageData(page)?.events;
  return { ...eventsSection, items: remote ?? events };
}
