// Chữ nhiều dòng do người quản trị nhập: dấu | hoặc Enter là xuống dòng, dòng trống là tách đoạn.
// Website hiện đúng các dòng này (frontend: white-space: pre-line). Dữ liệu lưu trong DB giữ nguyên.
export function toLines(text) {
  return String(text)
    .replace(/\r\n?/g, '\n')
    .replace(/[ \t]*\|[ \t]*/g, '\n')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}
