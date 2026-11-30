import { z } from 'zod';
import { idParam, link, optionalText, parse, requiredText, versionNumber } from '../../../core/validate.js';
import { PROVINCES } from '../models/provinces.js';
import * as service from '../services/partners.service.js';
import { toAdminPartner } from '../views/partner.view.js';

const mediaId = z.number().int().positive().max(2147483647).nullable().default(null);

export const partnerSchema = z.object({
  name: requiredText(200, 'tên đối tác'),
  region: z.enum(['bac', 'trung', 'tayNguyen', 'nam'], { error: 'Chọn miền.' }),
  province: z.enum(PROVINCES, { error: 'Chọn tỉnh, thành trong danh sách.' }),
  type: z.enum(['sponsor', 'spoke', 'potential'], { error: 'Chọn loại đối tác.' }),
  category: requiredText(60, 'nhóm lọc'),
  legendId: requiredText(60, 'chú giải'),
  cardLabel: optionalText(100),
  summary: optionalText(200),
  description: optionalText(500),
  detailUrl: link().default(''),
  logoId: mediaId,
  logoRoundId: mediaId,
  logoText: optionalText(60),
  comingSoon: z.boolean().default(false),
  hidden: z.boolean().default(false),
});

const send = (res, { row, images }, status = 200) =>
  res.status(status).json({ partner: toAdminPartner(row, images) });

export async function list(req, res) {
  const [{ rows, images }, options] = await Promise.all([service.listPartners(), service.getOptions()]);
  res.json({ partners: rows.map((row) => toAdminPartner(row, images)), options });
}

export async function create(req, res) {
  send(res, await service.createPartner(parse(partnerSchema, req.body)), 201);
}

export async function update(req, res) {
  const body = parse(partnerSchema.extend({ version: versionNumber }), req.body);
  send(res, await service.updatePartner(idParam(req.params.id), body));
}

export async function reorder(req, res) {
  const { ids } = parse(z.object({ ids: z.array(z.number().int().positive()).max(500) }), req.body);
  await service.reorderPartners(ids);
  res.json({ ok: true });
}
