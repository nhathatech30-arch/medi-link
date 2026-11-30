import { z } from 'zod';
import { idParam, link, optionalText, parse, requiredText, versionNumber } from '../../../core/validate.js';
import { EVENT_PAGES } from '../../content/models/pages.js';
import * as service from '../services/events.service.js';
import { toAdminEvent } from '../views/event.view.js';

const page = z.enum(EVENT_PAGES, { error: 'Trang không hợp lệ.' });

export const eventSchema = z.object({
  meta: optionalText(100),
  title: requiredText(200, 'tiêu đề'),
  excerpt: optionalText(500),
  href: link().default(''),
  imageId: z.number().int().positive().max(2147483647).nullable().default(null),
  hidden: z.boolean().default(false),
  placements: z.array(page).max(EVENT_PAGES.length).transform((list) => [...new Set(list)]),
});

const send = (res, { row, images }, status = 200) => res.status(status).json({ event: toAdminEvent(row, images) });

export async function list(req, res) {
  const { rows, images } = await service.listEvents();
  res.json({ events: rows.map((row) => toAdminEvent(row, images)) });
}

export async function create(req, res) {
  send(res, await service.createEvent(parse(eventSchema, req.body)), 201);
}

export async function update(req, res) {
  const body = parse(eventSchema.extend({ version: versionNumber }), req.body);
  send(res, await service.updateEvent(idParam(req.params.id), body));
}

export async function remove(req, res) {
  await service.deleteEvent(idParam(req.params.id));
  res.json({ ok: true });
}

export async function reorder(req, res) {
  const body = parse(z.object({ page, ids: z.array(z.number().int().positive()).max(500) }), req.body);
  await service.reorderEvents(body.page, body.ids);
  res.json({ ok: true });
}
