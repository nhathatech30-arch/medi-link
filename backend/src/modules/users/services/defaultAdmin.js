// Tài khoản Admin mặc định, backend tự tạo khi khởi động nếu email này chưa có.
// Ở đây CHỈ có mã băm scrypt của mật khẩu ban đầu (mật khẩu gửi riêng cho chủ tài khoản).
// Đăng nhập lần đầu xong phải đổi mật khẩu. Đã đổi hoặc đã có tài khoản thì không bị ghi đè.
// TẠM THỜI: khi đã siết lại phần đăng nhập thì xoá file này và lời gọi trong server.js.
export const DEFAULT_ADMIN = {
  email: 'tu.vo@hivns.com',
  fullName: 'Tu Vo',
  passwordHash:
    'scrypt$32768$8$1$60OQ8sanz7k3pmzUrd9/YA==$JH37plrtRk+0J8vodDBVeXDhpZuhX1hPSMXrsEOcdUiGhMQMF0rHNySc2VxAXLU1i+34yqGCRkoqpUj2Msbcsg==',
};
