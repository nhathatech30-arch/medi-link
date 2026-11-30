// Gọi API quản trị. Cookie phiên đi kèm tự động vì cùng nguồn gốc.
export class ApiError extends Error {
  constructor(status, { code, message, fields } = {}) {
    super(message || 'Có lỗi xảy ra, vui lòng thử lại.');
    this.status = status;
    this.code = code;
    this.fields = fields ?? {};
  }
}

export const UNAUTHORIZED_EVENT = 'ml-admin-unauthorized';

export async function api(path, { method = 'GET', body, form, signal } = {}) {
  let res;
  try {
    res = await fetch(`/api${path}`, {
      method,
      signal,
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: form ?? (body ? JSON.stringify(body) : undefined),
    });
  } catch (err) {
    if (err.name === 'AbortError') throw err;
    throw new ApiError(0, { message: 'Không kết nối được máy chủ.' });
  }
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    // Phiên hết hạn hoặc bị khoá giữa chừng → về trang đăng nhập.
    if (res.status === 401 && data?.error?.code === 'unauthorized') {
      window.dispatchEvent(new Event(UNAUTHORIZED_EVENT));
    }
    throw new ApiError(res.status, data?.error ?? { message: `Máy chủ trả lỗi ${res.status}.` });
  }
  if (data === null) throw new ApiError(res.status, { message: 'Không kết nối được máy chủ.' });
  return data;
}
