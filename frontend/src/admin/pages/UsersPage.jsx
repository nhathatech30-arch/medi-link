// Quản lý tài khoản (chỉ Admin).
import { useState } from 'react';
import { api } from '../api.js';
import { useAuth } from '../auth.jsx';
import { Alert, LoadState, Modal, Select, TextInput, formatDate, useConfirm, useLoad } from '../ui.jsx';
import { NewPasswordFields, PASSWORD_HINT, mismatch } from './AuthPages.jsx';

const ROLES = [
  { value: 'editor', label: 'Người sửa nội dung' },
  { value: 'admin', label: 'Admin' },
];
const roleName = (role) => ROLES.find((r) => r.value === role)?.label ?? role;

function status(user) {
  if (user.status === 'locked') return ['danger', 'Đã khoá'];
  if (user.status === 'invited') return ['warning', 'Chờ đặt mật khẩu'];
  if (!user.hasPassword) return ['warning', 'Chờ đặt lại mật khẩu'];
  if (user.mustChangePassword) return ['info', 'Chờ đổi mật khẩu tạm'];
  return ['success', 'Đang hoạt động'];
}

function UserForm({ user, isSelf, onClose, onSaved }) {
  const [form, setForm] = useState({
    fullName: user?.fullName ?? '',
    email: user?.email ?? '',
    role: user?.role ?? 'editor',
    password: '',
    again: '',
  });
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (key) => (value) => setForm((f) => ({ ...f, [key]: value }));

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    setErrors({});
    try {
      if (user) {
        const { fullName, role } = form;
        await api(`/admin/users/${user.id}`, { method: 'PATCH', body: { fullName, role } });
        onSaved({ kind: 'success', text: 'Đã lưu tài khoản.' }, user.id);
      } else {
        const { password, again, ...account } = form;
        if ((password || again) && password !== again) throw mismatch();
        const body = password ? { ...account, password } : account;
        const result = await api('/admin/users', { method: 'POST', body });
        if (password) {
          onSaved({
            kind: 'success',
            text: `Đã tạo tài khoản ${form.email}. Hãy đưa mật khẩu tạm cho người dùng qua kênh riêng; họ phải đổi khi đăng nhập lần đầu.`,
          });
        } else {
          onSaved(
            result.emailSent
              ? { kind: 'success', text: `Đã tạo tài khoản và gửi link đặt mật khẩu (hạn 48 giờ) tới ${form.email}.` }
              : { kind: 'warning', text: 'Đã tạo tài khoản nhưng CHƯA gửi được email. Hãy bấm "Đặt mật khẩu".' },
          );
        }
      }
    } catch (err) {
      setError(err.message);
      setErrors(err.fields ?? {});
      setBusy(false);
    }
  };

  return (
    <Modal title={user ? 'Sửa tài khoản' : 'Cấp tài khoản mới'} onClose={onClose}>
      <Alert>{error}</Alert>
      <form onSubmit={submit} noValidate>
        <TextInput label="Họ tên" required value={form.fullName} onChange={set('fullName')} error={errors.fullName} maxLength={100} />
        <TextInput
          label="Email"
          required
          type="email"
          value={form.email}
          onChange={set('email')}
          error={errors.email}
          disabled={Boolean(user)}
          autoComplete="off"
        />
        {isSelf ? (
          <p className="text-secondary">Vai trò: Admin (không tự đổi vai trò của mình).</p>
        ) : (
          <Select label="Vai trò" options={ROLES} value={form.role} onChange={set('role')} error={errors.role} />
        )}
        {!user && (
          <>
            <TextInput
              label="Mật khẩu"
              type="password"
              autoComplete="new-password"
              hint={`Mật khẩu tạm, người dùng phải đổi khi đăng nhập. ${PASSWORD_HINT} Để trống thì hệ thống gửi link qua email.`}
              value={form.password}
              onChange={set('password')}
              error={errors.password}
            />
            <TextInput
              label="Nhập lại mật khẩu"
              type="password"
              autoComplete="new-password"
              value={form.again}
              onChange={set('again')}
              error={errors.again}
            />
          </>
        )}
        <div className="d-flex justify-content-end gap-2">
          <button type="button" className="btn btn-outline-secondary" onClick={onClose}>
            Huỷ
          </button>
          <button type="submit" className="btn btn-primary" disabled={busy}>
            {busy ? 'Đang lưu…' : user ? 'Lưu' : 'Cấp tài khoản'}
          </button>
        </div>
      </form>
    </Modal>
  );
}

// Admin đặt mật khẩu cho người khác, không cần email.
function PasswordForm({ user, onClose, onSaved }) {
  const [value, setValue] = useState({ password: '', again: '' });
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    setErrors({});
    try {
      if (value.password !== value.again) throw mismatch();
      await api(`/admin/users/${user.id}/password`, { method: 'POST', body: { password: value.password } });
      onSaved({
        kind: 'success',
        text: `Đã đặt mật khẩu tạm cho ${user.email}. Hãy đưa cho người dùng qua kênh riêng; họ phải đổi khi đăng nhập.`,
      });
    } catch (err) {
      setError(err.message);
      setErrors(err.fields ?? {});
      setBusy(false);
    }
  };

  return (
    <Modal title="Đặt mật khẩu" onClose={onClose}>
      <p>
        Tài khoản <strong>{user.email}</strong>. Mật khẩu cũ (nếu có) hết hiệu lực và người này bị đăng xuất trên mọi
        thiết bị. Mật khẩu bạn đặt là tạm: họ phải đổi khi đăng nhập.
      </p>
      <Alert>{error}</Alert>
      <form onSubmit={submit} noValidate>
        <input type="email" name="username" autoComplete="username" value={user.email} readOnly hidden />
        <NewPasswordFields value={value} onChange={setValue} errors={errors} errorKey="password" />
        <div className="d-flex justify-content-end gap-2">
          <button type="button" className="btn btn-outline-secondary" onClick={onClose}>
            Huỷ
          </button>
          <button type="submit" className="btn btn-primary" disabled={busy}>
            {busy ? 'Đang lưu…' : 'Lưu mật khẩu'}
          </button>
        </div>
      </form>
    </Modal>
  );
}

export default function UsersPage() {
  const { user: me, setUser } = useAuth();
  const state = useLoad(() => api('/admin/users'), []);
  const [editing, setEditing] = useState(null);
  const [passwordFor, setPasswordFor] = useState(null);
  const [message, setMessage] = useState(null);
  const [busy, setBusy] = useState(false);
  const confirm = useConfirm();

  const act = async (user, action, question, done) => {
    if (question && !(await confirm(question))) return;
    setBusy(true);
    setMessage(null);
    try {
      const result = await api(`/admin/users/${user.id}/${action}`, { method: 'POST', body: {} });
      setMessage(
        result.emailSent === false
          ? { kind: 'warning', text: 'CHƯA gửi được email. Hãy bấm "Đặt mật khẩu", hoặc "Gửi lại link" sau.' }
          : { kind: 'success', text: done },
      );
    } catch (err) {
      setMessage({ kind: 'danger', text: err.message });
    }
    await state.reload();
    setBusy(false);
  };

  const button = (label, onClick, tone = 'secondary') => (
    <button type="button" className={`btn btn-sm btn-outline-${tone}`} disabled={busy} onClick={onClick}>
      {label}
    </button>
  );

  return (
    <>
      <div className="d-flex justify-content-between align-items-center mb-3 gap-2">
        <h1 className="h3 m-0">Tài khoản</h1>
        <button type="button" className="btn btn-primary" onClick={() => setEditing('new')}>
          + Cấp tài khoản
        </button>
      </div>
      <Alert kind={message?.kind}>{message?.text}</Alert>
      <LoadState {...state}>
        <ul className="list-group">
          {state.data?.users.map((u) => {
            const [kind, label] = status(u);
            const self = u.id === me.id;
            return (
              <li key={u.id} className="list-group-item adm-row">
                <div className="adm-row__main">
                  <strong>
                    {u.fullName}
                    {self && ' (bạn)'}
                  </strong>
                  <div className="small text-secondary">
                    {u.email} · {roleName(u.role)} · Đăng nhập gần nhất: {formatDate(u.lastLoginAt)}
                  </div>
                  <span className={`badge text-bg-${kind}`}>{label}</span>
                </div>
                <div className="adm-row__actions">
                  {button('Sửa', () => setEditing(u), 'primary')}
                  {!self && u.status !== 'locked' && button('Đặt mật khẩu', () => setPasswordFor(u), 'primary')}
                  {u.status !== 'locked' &&
                    !u.hasPassword &&
                    button('Gửi lại link', () => act(u, 'resend-link', null, `Đã gửi link mới tới ${u.email}.`))}
                  {!self &&
                    u.status !== 'locked' &&
                    u.hasPassword &&
                    button('Cấp lại mật khẩu', () =>
                      act(
                        u,
                        'reset-password',
                        {
                          title: 'Cấp lại mật khẩu',
                          text: `Mật khẩu hiện tại của ${u.fullName} sẽ hết hiệu lực ngay và link mới (hạn 1 giờ) được gửi tới ${u.email}.`,
                          action: 'Cấp lại',
                          danger: true,
                        },
                        `Đã gửi link đặt mật khẩu mới tới ${u.email}.`,
                      ),
                    )}
                  {!self &&
                    u.status !== 'locked' &&
                    button(
                      'Khoá',
                      () =>
                        act(
                          u,
                          'lock',
                          {
                            title: 'Khoá tài khoản',
                            text: `${u.fullName} sẽ bị đăng xuất ngay trên mọi thiết bị.`,
                            action: 'Khoá',
                            danger: true,
                          },
                          'Đã khoá tài khoản.',
                        ),
                      'danger',
                    )}
                  {u.status === 'locked' && button('Mở khoá', () => act(u, 'unlock', null, 'Đã mở khoá.'))}
                </div>
              </li>
            );
          })}
        </ul>
      </LoadState>
      {passwordFor && (
        <PasswordForm
          user={passwordFor}
          onClose={() => setPasswordFor(null)}
          onSaved={async (result) => {
            setPasswordFor(null);
            setMessage(result);
            await state.reload();
          }}
        />
      )}
      {editing && (
        <UserForm
          user={editing === 'new' ? null : editing}
          isSelf={editing.id === me.id}
          onClose={() => setEditing(null)}
          onSaved={async (result, id) => {
            setEditing(null);
            setMessage(result);
            await state.reload();
            // Sửa tên của chính mình thì cập nhật luôn trên thanh menu.
            if (id === me.id) setUser((await api('/auth/me')).user);
          }}
        />
      )}
    </>
  );
}
