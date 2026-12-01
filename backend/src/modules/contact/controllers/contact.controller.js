import { z } from 'zod';
import { email, idParam, parse } from '../../../core/validate.js';
import * as service from '../services/contact.service.js';
import { contactSchema } from '../services/contact.validation.js';
import { toRequest } from '../views/contact.view.js';

export async function submit(req, res) {
  // Bẫy bot: ô "website" ẩn với người thật. Bot điền vào thì trả lời như thành công nhưng không lưu.
  if (req.body?.website) return res.status(201).json({ ok: true });
  await service.submit(parse(contactSchema, req.body));
  return res.status(201).json({ ok: true });
}

const listQuery = z.object({
  status: z.enum(['new', 'done']).optional().catch(undefined),
  emailStatus: z.enum(['unsent', 'sent', 'failed', 'pending']).optional().catch(undefined),
  q: z.string().trim().max(100).optional().catch(undefined),
  page: z.coerce.number().int().min(1).max(100000).catch(1),
});

export async function list(req, res) {
  const query = parse(listQuery, req.query);
  const { rows, names, total, counts, pageSize } = await service.listRequests(query);
  res.json({ requests: rows.map((r) => toRequest(r, names)), total, counts, page: query.page, pageSize });
}

const one = (res, { rows, names }) => res.json({ request: toRequest(rows[0], names) });

export async function update(req, res) {
  const body = parse(
    z.object({
      status: z.enum(['new', 'done'], { error: 'Trạng thái không hợp lệ.' }).optional(),
      note: z.string().trim().max(2000, 'Ghi chú tối đa 2000 ký tự.').optional(),
    }),
    req.body,
  );
  one(res, await service.updateRequest(idParam(req.params.id), body, req.user.id));
}

export async function resend(req, res) {
  one(res, await service.resend(idParam(req.params.id)));
}

export async function remove(req, res) {
  await service.removeRequest(idParam(req.params.id));
  res.json({ ok: true });
}

export async function getSettings(req, res) {
  res.json(await service.getNotifySettings());
}

export async function saveSettings(req, res) {
  const { emails } = parse(z.object({ emails: z.array(email).max(10, 'Tối đa 10 email.') }), req.body);
  res.json(await service.setNotifyEmails([...new Set(emails)]));
}
