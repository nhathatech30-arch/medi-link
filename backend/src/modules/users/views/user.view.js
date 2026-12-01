// Không bao giờ trả mã băm mật khẩu ra ngoài.
export const toUser = (row) => ({
  id: row.id,
  email: row.email,
  fullName: row.full_name,
  role: row.role,
  status: row.status,
  hasPassword: Boolean(row.password_hash),
  mustChangePassword: row.must_change_password,
  lastLoginAt: row.last_login_at,
  createdAt: row.created_at,
});
