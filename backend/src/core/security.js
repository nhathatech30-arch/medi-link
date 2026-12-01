// Bảo vệ chung cho API: kiểm Origin (chống CSRF), giới hạn số lần gọi.
import { rateLimit, ipKeyGenerator } from 'express-rate-limit';
import { forbidden } from './errors.js';

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

// Mọi yêu cầu thay đổi dữ liệu phải đến từ đúng website (trình duyệt luôn gửi Origin cho các yêu cầu này).
export function originCheck(allowedOrigins) {
  const allowed = new Set(allowedOrigins);
  return (req, res, next) => {
    if (SAFE_METHODS.has(req.method) || allowed.has(req.get('origin'))) return next();
    return next(forbidden('Yêu cầu không đến từ website MEDI-LINK.'));
  };
}

// `key(req)`: phân biệt thêm theo nội dung (ví dụ email); `perIp: false` thì không tính IP.
export function limiter({ windowMs, limit, key, perIp = true, message, skipSuccessfulRequests = false }) {
  return rateLimit({
    windowMs,
    limit,
    skipSuccessfulRequests,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    keyGenerator: (req) => {
      const parts = [];
      if (perIp) parts.push(ipKeyGenerator(req.ip ?? ''));
      if (key) parts.push(key(req));
      return parts.join('|');
    },
    handler: (req, res) => {
      res.status(429).json({
        error: {
          code: 'rate_limited',
          message: message || 'Bạn thao tác quá nhiều lần. Vui lòng thử lại sau ít phút.',
        },
      });
    },
  });
}
