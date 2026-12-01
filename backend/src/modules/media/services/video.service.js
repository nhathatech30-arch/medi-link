// Video tải lên: chỉ nhận MP4 và WebM (xét nội dung tệp, không tin tên tệp), giữ nguyên, không chuyển mã.
import { randomBytes } from 'node:crypto';
import { mkdir, open, rename, stat } from 'node:fs/promises';
import path from 'node:path';
import { config } from '../../../core/config.js';
import { badRequest } from '../../../core/errors.js';
import { UPLOAD_PREFIX } from './image.service.js';

// Thư mục tên bắt đầu bằng dấu chấm nên không được phục vụ qua /uploads.
export const tempDir = () => path.join(config.uploadDir, '.tmp');

// "Nhãn" của họ MP4. Ảnh HEIC / AVIF và QuickTime (.mov) cũng dùng khung này nhưng nhãn khác.
const MP4_BRANDS = new Set(['isom', 'iso2', 'iso4', 'iso5', 'iso6', 'mp41', 'mp42', 'avc1', 'dash', 'mmp4', 'M4V ', 'MSNV']);
const NOT_VIDEO_BRANDS = new Set(['avif', 'avis', 'heic', 'heix', 'mif1', 'msf1', 'qt  ']);

export function detectVideo(head) {
  if (head.length >= 12 && head.toString('latin1', 4, 8) === 'ftyp') {
    const size = Math.min(head.readUInt32BE(0), head.length);
    const major = head.toString('latin1', 8, 12);
    const brands = [major];
    for (let at = 16; at + 4 <= size; at += 4) brands.push(head.toString('latin1', at, at + 4));
    return !NOT_VIDEO_BRANDS.has(major) && brands.some((b) => MP4_BRANDS.has(b)) ? 'mp4' : null;
  }
  const ebml = head.length >= 4 && head.readUInt32BE(0) === 0x1a45dfa3;
  return ebml && head.subarray(0, 64).includes('webm') ? 'webm' : null;
}

export async function storeVideo(tempPath) {
  const head = Buffer.alloc(256);
  const handle = await open(tempPath, 'r');
  let read;
  try {
    ({ bytesRead: read } = await handle.read(head, 0, head.length, 0));
  } finally {
    await handle.close();
  }
  const extension = detectVideo(head.subarray(0, read));
  if (!extension) throw badRequest('Chỉ nhận video MP4 hoặc WebM hợp lệ.', { file: 'Video không hợp lệ.' });

  const filename = `${randomBytes(16).toString('hex')}.${extension}`;
  const { size } = await stat(tempPath);
  await mkdir(config.uploadDir, { recursive: true });
  await rename(tempPath, path.join(config.uploadDir, filename));
  return { url: `${UPLOAD_PREFIX}${filename}`, width: null, height: null, sizeBytes: size };
}
