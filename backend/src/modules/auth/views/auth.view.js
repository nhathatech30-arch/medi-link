export const forgotMessage = {
  ok: true,
  message: 'Nếu email này có tài khoản đang hoạt động, chúng tôi đã gửi link đặt mật khẩu. Hãy kiểm tra hộp thư.',
};

export const tokenInfo = ({ user, purpose }) => ({ email: user.email, fullName: user.full_name, purpose });
