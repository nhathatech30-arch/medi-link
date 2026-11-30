// Lỗi có mã HTTP + xử lý lỗi chung. Mọi lỗi trả về dạng { error: { code, message, fields? } }.

export class HttpError extends Error {
  constructor(status, code, message, fields) {
    super(message);
    this.status = status;
    this.code = code;
    this.fields = fields;
  }
}

export const badRequest = (message, fields) => new HttpError(400, 'invalid', message, fields);
export const unauthorized = (message = 'Bạn cần đăng nhập.') => new HttpError(401, 'unauthorized', message);
export const forbidden = (message = 'Bạn không có quyền thực hiện việc này.') =>
  new HttpError(403, 'forbidden', message);
export const notFound = (message = 'Không tìm thấy.') => new HttpError(404, 'not_found', message);
export const conflict = (message, code = 'conflict') => new HttpError(409, code, message);

export const staleVersion = () =>
  conflict('Nội dung vừa được người khác sửa. Hãy tải lại để xem bản mới nhất rồi sửa tiếp.', 'stale_version');

export function notFoundHandler(req, res, next) {
  next(notFound());
}

// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  let error = err;
  if (err?.type === 'entity.parse.failed') error = badRequest('Dữ liệu gửi lên không đọc được.');
  else if (err?.type === 'entity.too.large') error = new HttpError(413, 'too_large', 'Dữ liệu gửi lên quá lớn.');
  else if (err?.name === 'MulterError') {
    error =
      err.code === 'LIMIT_FILE_SIZE'
        ? new HttpError(413, 'too_large', 'Ảnh vượt quá 8 MB.')
        : badRequest('Tệp tải lên không hợp lệ.');
  }

  if (!(error instanceof HttpError)) {
    console.error('[api]', req.method, req.path, err);
    error = new HttpError(500, 'server_error', 'Máy chủ gặp lỗi, vui lòng thử lại.');
  }
  if (res.headersSent) return res.end();
  return res.status(error.status).json({
    error: { code: error.code, message: error.message, fields: error.fields },
  });
}
