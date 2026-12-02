import { toLines } from '../../../core/text.js';
import { toMedia } from '../../media/views/media.view.js';

const shared = (row) => ({
  slug: row.slug,
  name: row.name,
  region: row.region,
  province: row.province,
  type: row.type,
  category: row.category,
  legendId: row.legend_id,
  cardLabel: row.card_label,
  summary: row.summary,
  description: row.description,
  logoText: row.logo_text,
  comingSoon: row.coming_soon,
});

// Dạng website dùng (giống partners.model.js của frontend).
export const toPublicPartner = (row, images) => ({
  ...shared(row),
  description: toLines(row.description),
  logoText: row.logo_text || undefined,
  detailUrl: row.detail_url || null,
  logo: images.get(row.logo_id)?.url ?? null,
  logoRound: images.get(row.logo_round_id)?.url ?? null,
});

export function toAdminPartner(row, images) {
  const media = (id) => (images.has(id) ? toMedia(images.get(id)) : null);
  return {
    id: row.id,
    ...shared(row),
    detailUrl: row.detail_url,
    logoId: row.logo_id,
    logoRoundId: row.logo_round_id,
    logo: media(row.logo_id),
    logoRound: media(row.logo_round_id),
    hidden: row.hidden,
    version: row.version,
  };
}
