-- Mật khẩu do Admin đặt chỉ là tạm: người dùng phải đổi trước khi dùng trang quản trị.
ALTER TABLE users ADD COLUMN must_change_password boolean NOT NULL DEFAULT false;

-- Mật khẩu ban đầu của tài khoản mặc định trước đây (mã băm từng nằm trong mã nguồn công khai):
-- ai chưa đổi thì phải đổi.
UPDATE users SET must_change_password = true
 WHERE password_hash = 'scrypt$32768$8$1$60OQ8sanz7k3pmzUrd9/YA==$JH37plrtRk+0J8vodDBVeXDhpZuhX1hPSMXrsEOcdUiGhMQMF0rHNySc2VxAXLU1i+34yqGCRkoqpUj2Msbcsg==';
