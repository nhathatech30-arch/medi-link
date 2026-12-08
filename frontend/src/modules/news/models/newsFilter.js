// Lọc bài viết theo "lĩnh vực" ghi trong nhãn sự kiện. Dùng cho trang Tin tức và trang quản trị Tin tức.

// So lĩnh vực không phân biệt hoa thường, "&" / "và", khoảng trắng thừa.
export const normalize = (text) =>
  String(text ?? '')
    .normalize('NFC')
    .toLowerCase()
    .replace(/&|(?<=\s)và(?=\s)/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

// Nhãn là ô chữ tự do, dạng "2026 · Câu chuyện" hoặc "2026.Câu chuyện": bỏ phần năm, còn lại là lĩnh vực.
export const fieldOf = (meta = '') => normalize(String(meta).replace(/^\s*\d{4}\s*[·•.,:|–-]?/, ''));

// Bài (theo nhãn `meta`) có thuộc lĩnh vực `field` của tab không. Tab không có lĩnh vực là tab hiện tất cả.
export const matchesField = (meta, field) => !field || fieldOf(meta) === normalize(field);
