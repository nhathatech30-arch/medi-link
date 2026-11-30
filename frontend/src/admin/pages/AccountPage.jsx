// "Tài khoản của tôi": thông tin và đổi mật khẩu.
import { useState } from 'react';
import { api } from '../api.js';
import { useAuth } from '../auth.jsx';
import { Alert, TextInput } from '../ui.jsx';
import { NewPasswordFields, mismatch } from './AuthPages.jsx';

const EMPTY = { currentPassword: '', password: '', again: '' };

export default function AccountPage() {
  const { user } = useAuth();
  const [value, setValue] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setMessage(null);
    setErrors({});
    try {
      if (value.password !== value.again) throw mismatch();
      await api('/auth/password/change', {
        method: 'POST',
        body: { currentPassword: value.currentPassword, newPassword: value.password },
      });
      setValue(EMPTY);
      setMessage({ kind: 'success', text: 'Đã đổi mật khẩu. Các thiết bị khác đã được đăng xuất.' });
    } catch (err) {
      setErrors(err.fields ?? {});
      setMessage({ kind: 'danger', text: err.message });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="adm-narrow">
      <h1 className="h3 mb-3">Tài khoản của tôi</h1>
      <div className="card card-body mb-3">
        <strong>{user.fullName}</strong>
        <div>{user.email}</div>
        <div className="text-secondary">{user.role === 'admin' ? 'Admin' : 'Người sửa nội dung'}</div>
      </div>
      <div className="card card-body">
        <h2 className="h5">Đổi mật khẩu</h2>
        <Alert kind={message?.kind}>{message?.text}</Alert>
        <form onSubmit={submit} noValidate>
          <input type="email" name="username" autoComplete="username" value={user.email} readOnly hidden />
          <TextInput
            label="Mật khẩu hiện tại"
            type="password"
            autoComplete="current-password"
            value={value.currentPassword}
            onChange={(currentPassword) => setValue({ ...value, currentPassword })}
            error={errors.currentPassword}
          />
          <NewPasswordFields value={value} onChange={setValue} errors={errors} errorKey="newPassword" />
          <button type="submit" className="btn btn-primary" disabled={busy}>
            {busy ? 'Đang lưu…' : 'Đổi mật khẩu'}
          </button>
        </form>
      </div>
    </div>
  );
}
