// C – dữ liệu cho section sự kiện.
import { eventsSection, events } from '../models/events.model.js';

export function useEvents() {
  return { ...eventsSection, items: events };
}
