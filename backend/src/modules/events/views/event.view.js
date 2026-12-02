import { toLines } from '../../../core/text.js';
import { toMedia } from '../../media/views/media.view.js';

// Dạng website dùng (giống events.model.js của frontend).
export function toPublicEvent(row, images) {
  const image = images.get(row.image_id);
  return {
    id: row.id,
    meta: row.meta,
    title: row.title,
    excerpt: toLines(row.excerpt),
    href: row.href,
    image: image ? { src: image.url, alt: image.alt || row.title } : null,
  };
}

export function toAdminEvent(row, images) {
  const image = images.get(row.image_id);
  return {
    id: row.id,
    meta: row.meta,
    title: row.title,
    excerpt: row.excerpt,
    href: row.href,
    imageId: row.image_id,
    image: image ? toMedia(image) : null,
    hidden: row.hidden,
    version: row.version,
    placements: row.placements,
  };
}
