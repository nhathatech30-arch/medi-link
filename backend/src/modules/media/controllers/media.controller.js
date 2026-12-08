import { rm } from 'node:fs/promises';
import { z } from 'zod';
import { badRequest } from '../../../core/errors.js';
import { idParam, optionalText, parse } from '../../../core/validate.js';
import { MEDIA_PAGES } from '../../content/models/pages.js';
import * as service from '../services/media.service.js';
import { toMedia } from '../views/media.view.js';

const page = z.enum(MEDIA_PAGES, { error: 'Trang không hợp lệ.' });
const alt = optionalText(300);

function fileOf(req) {
  if (!req.file) throw badRequest('Hãy chọn một ảnh.', { file: 'Hãy chọn một ảnh.' });
  return req.file.buffer;
}

export async function list(req, res) {
  const type = z.enum(['image', 'video'], { error: 'Loại tệp không hợp lệ.' });
  const query = parse(z.object({ page: page.optional(), type: type.optional() }), req.query);
  res.json({ media: (await service.list(query)).map(({ row, usage }) => toMedia(row, usage)) });
}

export async function upload(req, res) {
  const body = parse(z.object({ page, alt }), req.body);
  const row = await service.upload({ ...body, buffer: fileOf(req), userId: req.user.id });
  res.status(201).json({ media: toMedia(row, []) });
}

export async function uploadVideo(req, res) {
  try {
    const body = parse(z.object({ page, alt }), req.body);
    if (!req.file) throw badRequest('Hãy chọn một video.', { file: 'Hãy chọn một video.' });
    const row = await service.uploadVideo({ ...body, tempPath: req.file.path, userId: req.user.id });
    res.status(201).json({ media: toMedia(row, []) });
  } finally {
    // Tệp hợp lệ đã được chuyển đi; còn lại ở thư mục tạm thì xoá.
    if (req.file) await rm(req.file.path, { force: true });
  }
}

export async function update(req, res) {
  const body = parse(z.object({ alt: z.string().trim().max(300, 'Tối đa 300 ký tự.') }), req.body);
  res.json({ media: toMedia(await service.updateAlt(idParam(req.params.id), body.alt)) });
}

export async function replace(req, res) {
  const row = await service.replace(idParam(req.params.id), { buffer: fileOf(req), userId: req.user.id });
  res.json({ media: toMedia(row) });
}

export async function remove(req, res) {
  await service.remove(idParam(req.params.id));
  res.json({ ok: true });
}
