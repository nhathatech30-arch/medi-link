// Kiểm và chuẩn hoá ảnh tải lên: đúng là JPG / PNG / WebP, thu nhỏ, đổi sang WebP (bỏ luôn metadata).
// Không nhận SVG vì SVG có thể chứa mã chạy được.
import { randomBytes } from 'node:crypto';
import { mkdir, unlink, writeFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import { config } from '../../../core/config.js';
import { badRequest } from '../../../core/errors.js';

const MAX_EDGE = 2400;
const MAX_PIXELS = 50_000_000;
export const UPLOAD_PREFIX = '/uploads/';

// Xét byte đầu tiên của tệp, không tin tên tệp hay loại do trình duyệt khai.
function looksLikeAllowedImage(buffer) {
  const jpeg = buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  const png = buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
  const webp = buffer.toString('latin1', 0, 4) === 'RIFF' && buffer.toString('latin1', 8, 12) === 'WEBP';
  return jpeg || png || webp;
}

const notAnImage = () => badRequest('Chỉ nhận ảnh JPG, PNG hoặc WebP hợp lệ.', { file: 'Ảnh không hợp lệ.' });

export async function storeImage(buffer) {
  if (!buffer?.length || !looksLikeAllowedImage(buffer)) throw notAnImage();
  let output;
  try {
    output = await sharp(buffer, { limitInputPixels: MAX_PIXELS, failOn: 'error' })
      .rotate() // xoay theo thông tin EXIF của máy ảnh
      .resize({ width: MAX_EDGE, height: MAX_EDGE, fit: 'inside', withoutEnlargement: true })
      .webp({ quality: 82 })
      .toBuffer({ resolveWithObject: true });
  } catch {
    throw notAnImage();
  }
  const filename = `${randomBytes(16).toString('hex')}.webp`;
  await mkdir(config.uploadDir, { recursive: true });
  await writeFile(path.join(config.uploadDir, filename), output.data, { flag: 'wx' });
  return {
    url: `${UPLOAD_PREFIX}${filename}`,
    width: output.info.width,
    height: output.info.height,
    sizeBytes: output.data.length,
  };
}

// Xoá tệp tải lên (ảnh hoặc video).
export async function deleteStoredFile(url) {
  if (!url.startsWith(UPLOAD_PREFIX)) return;
  await unlink(path.join(config.uploadDir, path.basename(url))).catch((err) => {
    if (err.code !== 'ENOENT') console.error('[media] Không xoá được tệp:', err.message);
  });
}
