import { z } from 'zod';
import { notFound } from '../../../core/errors.js';
import { idParam, parse, versionNumber } from '../../../core/validate.js';
import { listPublicEvents } from '../../events/services/events.service.js';
import { listPublicPartners } from '../../partners/services/partners.service.js';
import { EVENT_PAGES, PAGE_IDS, PAGES } from '../models/pages.js';
import * as service from '../services/content.service.js';
import { toAdminBlock, toMediaMap, toRevision } from '../views/content.view.js';

function pageParam(req) {
  const { page } = req.params;
  if (!PAGE_IDS.includes(page)) throw notFound('Không có trang này.');
  return page;
}

export async function publicPage(req, res) {
  const page = pageParam(req);
  const body = { page, blocks: await service.getPublicBlocks(page) };
  if (EVENT_PAGES.includes(page)) body.events = await listPublicEvents(page);
  if (page === 'partners') body.partners = await listPublicPartners();
  res.set('Cache-Control', 'no-cache').json(body);
}

export async function adminPage(req, res) {
  const page = pageParam(req);
  const { blocks, names, images } = await service.getAdminPage(page);
  res.json({
    page,
    label: PAGES[page],
    blocks: blocks.map((b) => toAdminBlock({ ...b, names })),
    media: toMediaMap(images),
  });
}

const sendBlock = (res, { def, row, names, images }) =>
  res.json({ block: toAdminBlock({ def, row, names }), media: toMediaMap(images) });

export async function save(req, res) {
  const body = parse(
    z.object({ version: versionNumber, data: z.record(z.string(), z.unknown(), { error: 'Thiếu dữ liệu.' }) }),
    req.body,
  );
  sendBlock(res, await service.saveBlock(pageParam(req), req.params.key, body, req.user.id));
}

export async function revisions(req, res) {
  const { rows, names } = await service.listRevisions(pageParam(req), req.params.key);
  res.json({ revisions: rows.map((r) => toRevision(r, names)) });
}

export async function restore(req, res) {
  const { version } = parse(z.object({ version: versionNumber }), req.body);
  sendBlock(
    res,
    await service.restoreRevision(
      pageParam(req),
      req.params.key,
      idParam(req.params.revisionId),
      version,
      req.user.id,
    ),
  );
}
