// Bộ khai báo trường dùng cho mọi khối nội dung. Một khai báo dùng cho ba việc:
//   1. kiểm dữ liệu khi lưu (buildSchema)
//   2. định dạng JSON cho website (toPublic)
//   3. vẽ form trên trang quản trị (gửi nguyên khai báo cho frontend)
import { z } from 'zod';
import { toLines } from '../../../core/text.js';
import { isSafeLink } from '../../../core/validate.js';

const field = (type, defaults) => (label, options = {}) => ({ type, label, ...defaults, ...options });

export const f = {
  text: field('text', { required: true, max: 200 }),
  textarea: field('textarea', { required: true, max: 2000 }),
  // Chữ có đoạn tô màu: **chữ cần tô**; dấu | tách đoạn (điểm ngắt dòng trên điện thoại).
  rich: field('rich', { required: true, max: 300 }),
  bool: field('bool', {}),
  // Lưu mã ảnh trong thư viện. output 'object' → { src, alt }, 'url' → chuỗi đường dẫn.
  image: field('image', { required: false, output: 'object' }),
  youtube: field('youtube', { required: false, max: 300 }),
  // Video tải lên: lưu mã trong thư viện, website nhận đường dẫn.
  video: field('video', {}),
  link: field('link', { required: true, max: 500 }),
  color: field('color', { required: true }),
  // Cỡ chữ và màu chữ của MỘT ô chữ (đi kèm ô đó, tên `<ô>Style`; được thêm tự động bởi withTextStyles).
  style: field('style', { required: false }),
  number: field('number', { min: 0, max: 100000 }),
  select: (label, options, extra = {}) => ({ type: 'select', label, options, ...extra }),
  strings: field('strings', { max: 200, maxItems: 20 }),
  group: (label, fields, extra = {}) => ({ type: 'group', label, fields, ...extra }),
  // fixed: không thêm / xoá / đổi thứ tự (vị trí gắn với thiết kế).
  list: (label, fields, extra = {}) => ({
    type: 'list',
    label,
    fields,
    fixed: false,
    minItems: 0,
    maxItems: 50,
    ...extra,
  }),
};

export function youtubeId(value) {
  const text = String(value ?? '').trim();
  if (!text) return null;
  const ID = /^[A-Za-z0-9_-]{11}$/;
  if (ID.test(text)) return text;
  let url;
  try {
    url = new URL(/^https?:\/\//i.test(text) ? text : `https://${text}`);
  } catch {
    return null;
  }
  const host = url.hostname.replace(/^(www\.|m\.|music\.)/, '');
  let id = null;
  if (host === 'youtu.be') id = url.pathname.split('/')[1];
  else if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
    const [, first, second] = url.pathname.split('/');
    if (first === 'watch') id = url.searchParams.get('v');
    else if (['embed', 'shorts', 'live', 'v'].includes(first)) id = second;
  }
  return id && ID.test(id) ? id : null;
}

export function richToParts(value) {
  return String(value ?? '')
    .split('|')
    .flatMap((segment) =>
      // split với nhóm bắt: phần ở vị trí lẻ là chữ nằm giữa ** **
      segment.split(/\*\*(.+?)\*\*/).map((text, i) => (i % 2 ? { text, accent: true } : { text })),
    )
    .filter((part) => part.text !== '');
}

// ---------- Cỡ chữ và màu chữ cho từng ô chữ ----------

// Mức cỡ chữ so với cỡ mặc định của website (frontend áp dụng bằng `zoom`, tự co theo màn hình).
export const TEXT_SCALES = { sm: 0.85, lg: 1.2, xl: 1.5 };

const STYLEABLE = new Set(['text', 'textarea', 'rich']);
// Ô chữ chỉ hiện ở một trạng thái nhất định (ô chờ, báo gửi form…) hoặc chỉ cho trình đọc màn hình: không chỉnh được.
const NOT_STYLEABLE = new Set([
  'placeholder',
  'portraitPlaceholder',
  'fullName',
  'sendingLabel',
  'successMessage',
  'errorMessage',
  'errorSummary',
  'success',
]);

// Thêm `<ô>Style` ngay sau mỗi ô chữ (tiêu đề, mô tả, nút…), kể cả ô trong nhóm và trong danh sách.
// Khối của trang 'layout' (menu, chân trang, logo) không được thêm.
function addTextStyles(fields) {
  const out = {};
  for (const [key, def] of Object.entries(fields)) {
    if (NOT_STYLEABLE.has(key)) {
      out[key] = def;
    } else if (def.type === 'group' || def.type === 'list') {
      out[key] = { ...def, fields: addTextStyles(def.fields) };
    } else {
      out[key] = def;
      if (STYLEABLE.has(def.type) && def.style !== false) out[`${key}Style`] = f.style(`Cỡ chữ và màu — ${def.label}`);
    }
  }
  return out;
}

export const withTextStyles = (blocks) =>
  blocks.map((block) => (block.page === 'layout' ? block : { ...block, fields: addTextStyles(block.fields) }));

// ---------- Kiểm dữ liệu ----------

const wrongType = { error: 'Giá trị không hợp lệ.' };

function textSchema({ required, max }) {
  const base = z.string(wrongType).trim().max(max, `Tối đa ${max} ký tự.`);
  return required ? base.min(1, 'Không được để trống.') : base;
}

export const itemId = z.string(wrongType).regex(/^[a-z0-9][a-z0-9-]{0,59}$/, 'Mã mục không hợp lệ.');

function fieldSchema(def) {
  switch (def.type) {
    case 'text':
    case 'textarea':
    case 'rich':
      return textSchema(def);
    case 'link':
      return textSchema(def).refine(
        isSafeLink,
        'Liên kết phải bắt đầu bằng /, #, http://, https://, mailto: hoặc tel:.',
      );
    case 'youtube':
      return textSchema(def).refine((v) => !v || youtubeId(v), 'Không nhận ra link YouTube này.');
    case 'color': {
      const base = z
        .string(wrongType)
        .trim()
        .regex(/^(#[0-9a-fA-F]{6})?$/, 'Màu dạng #rrggbb.');
      return def.required ? base.min(1, 'Chọn một màu.') : base;
    }
    case 'style':
      // size: '' (mặc định) | sm | lg | xl; color: '' (mặc định) | #rrggbb. Dữ liệu cũ chưa có thì coi như mặc định.
      return z
        .object({
          size: z.enum(['', ...Object.keys(TEXT_SCALES)], wrongType).default(''),
          color: z
            .string(wrongType)
            .trim()
            .regex(/^(#[0-9a-fA-F]{6})?$/, 'Màu dạng #rrggbb.')
            .transform((v) => v.toLowerCase())
            .default(''),
        })
        .default({ size: '', color: '' });
    case 'bool':
      return z.boolean(wrongType);
    case 'number':
      return z.number(wrongType).min(def.min).max(def.max);
    case 'select':
      return z.enum(
        def.options.map((o) => o.value),
        wrongType,
      );
    case 'video':
      // Không bắt buộc; khối đã lưu trước khi có trường này coi như chưa chọn.
      return z.number(wrongType).int().positive().max(2147483647).nullable().default(null);
    case 'image': {
      const base = z.number(wrongType).int().positive().max(2147483647).nullable();
      return def.required ? base.refine((v) => v !== null, 'Hãy chọn ảnh.') : base;
    }
    case 'strings':
      return z
        .array(textSchema({ required: true, max: def.max }), wrongType)
        .max(def.maxItems, `Tối đa ${def.maxItems} dòng.`);
    case 'group':
      return buildSchema(def.fields);
    case 'list':
      return z
        .array(buildSchema(def.fields).extend({ id: itemId }), wrongType)
        .min(def.minItems, `Cần ít nhất ${def.minItems} mục.`)
        .max(def.maxItems, `Tối đa ${def.maxItems} mục.`)
        .superRefine((items, ctx) => {
          const seen = new Set();
          items.forEach((item, i) => {
            if (seen.has(item.id)) ctx.addIssue({ code: 'custom', path: [i, 'id'], message: 'Mã mục bị trùng.' });
            seen.add(item.id);
          });
        });
    default:
      throw new Error(`Kiểu trường không hỗ trợ: ${def.type}`);
  }
}

export function buildSchema(fields) {
  return z.object(
    Object.fromEntries(Object.entries(fields).map(([key, def]) => [key, fieldSchema(def)])),
    wrongType,
  );
}

// ---------- Duyệt dữ liệu ----------

// `types`: loại trường cần lấy ('image', 'video').
export function collectMediaIds(fields, data, types = ['image', 'video'], found = new Set()) {
  for (const [key, def] of Object.entries(fields)) {
    const value = data?.[key];
    if (value === undefined || value === null) continue;
    if (types.includes(def.type)) found.add(value);
    else if (def.type === 'group') collectMediaIds(def.fields, value, types, found);
    else if (def.type === 'list') value.forEach((item) => collectMediaIds(def.fields, item, types, found));
  }
  return found;
}

// Đổi dữ liệu lưu trong DB thành đúng hình dạng mà các model của frontend đang dùng.
// Chữ thực sự hiện trên website của một ô (để frontend tìm đúng phần tử cần áp cỡ chữ / màu).
const plainText = (value) => (Array.isArray(value) ? value.map((part) => part.text).join('') : String(value));

// `styled`: nơi gom các ô có cỡ chữ / màu riêng — [{ text, size?, color? }] — gửi kèm khối dưới tên `$styled`.
export function toPublic(fields, data, media, styled) {
  const out = {};
  for (const [key, def] of Object.entries(fields)) {
    const value = data?.[key];
    if (value === undefined) continue; // thiếu thì frontend dùng nội dung mặc định
    if (def.type === 'style') {
      // Không đưa vào dữ liệu hiển thị; chỉ ghi nhận cho ô chữ đứng ngay trước.
      const target = key.slice(0, -'Style'.length);
      const size = value?.size in TEXT_SCALES ? value.size : undefined;
      const color = value?.color || undefined;
      const text = out[target] === undefined ? '' : plainText(out[target]);
      if (styled && text.trim() && (size || color)) {
        styled.push({ text, ...(size ? { size } : {}), ...(color ? { color } : {}) });
      }
    } else if (def.type === 'rich') out[key] = richToParts(value);
    else if (def.type === 'youtube') out[key] = youtubeId(value);
    else if (def.type === 'textarea') out[key] = typeof value === 'string' ? toLines(value) : value;
    else if (def.type === 'group') out[key] = toPublic(def.fields, value, media, styled);
    else if (def.type === 'list') {
      out[key] = value.map((item) => ({ id: item.id, ...toPublic(def.fields, item, media, styled) }));
    } else if (def.type === 'video') {
      out[key] = media.get(value)?.url ?? null;
    } else if (def.type === 'image') {
      const found = value === null ? null : media.get(value);
      if (!found) {
        if (!def.required) out[key] = null;
      } else if (def.output === 'url') out[key] = found.url;
      // Kèm kích thước để website dựng khung đúng tỉ lệ ảnh ngay từ đầu (không nhảy trang khi ảnh tải xong).
      else out[key] = { src: found.url, alt: found.alt, width: found.width, height: found.height };
    } else out[key] = value;
  }
  return out;
}
