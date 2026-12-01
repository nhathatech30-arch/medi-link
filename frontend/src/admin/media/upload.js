// Tải ảnh lên máy chủ.
import { api } from '../api.js';

export const ACCEPT = 'image/jpeg,image/png,image/webp';
export const MAX_BYTES = 8 * 1024 * 1024;

export const KINDS = {
  image: {
    name: 'ảnh',
    accept: ACCEPT,
    maxBytes: MAX_BYTES,
    types: 'Chỉ nhận ảnh JPG, PNG hoặc WebP.',
    tooBig: 'Ảnh vượt quá 8 MB.',
    hint: 'JPG, PNG, WebP, tối đa 8 MB.',
    path: '/admin/media',
  },
  video: {
    name: 'video',
    accept: 'video/mp4,video/webm',
    maxBytes: 100 * 1024 * 1024,
    types: 'Chỉ nhận video MP4 hoặc WebM.',
    tooBig: 'Video vượt quá 100 MB.',
    hint: 'MP4 (H.264) hoặc WebM, tối đa 100 MB.',
    path: '/admin/media/video',
  },
};

export function checkFile(file, kind = 'image') {
  const rules = KINDS[kind];
  if (!file) return `Hãy chọn một ${rules.name}.`;
  if (!rules.accept.split(',').includes(file.type)) return rules.types;
  if (file.size > rules.maxBytes) return rules.tooBig;
  return '';
}

export function uploadFile({ file, page, alt, kind = 'image' }) {
  const form = new FormData();
  form.append('page', page);
  form.append('alt', alt);
  form.append('file', file);
  return api(KINDS[kind].path, { method: 'POST', form });
}

export function replaceImage(id, file) {
  const form = new FormData();
  form.append('file', file);
  return api(`/admin/media/${id}/replace`, { method: 'POST', form });
}
