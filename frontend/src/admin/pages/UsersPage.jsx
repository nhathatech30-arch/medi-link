// Quản lý tài khoản (chỉ Admin).
import { useState } from 'react';
import { api } from '../api.js';
import { useAuth } from '../auth.jsx';
import { Alert, LoadState, Modal, Select, TextInput, formatDate, useConfirm, useLoad } from '../ui.jsx';
import { NewPasswordFields, mismatch } from './AuthPages.jsx';

const ROLES = [
  { value: 'editor', label: 'Người sửa nội dung' },
  { value: 'admin', label: 'Admin' },
];
const roleName = (role) => ROLES.find((r) => r.value === role)?.label ?? role;

// Mật khẩu đầu tiên: ngẫu nhiên, 3 nhóm 4 ký tự, bỏ những ký tự dễ đọc nhầm (0 O 1 l I).
const PASSWORD_CHARS = 'abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789';
function generatePassword() {
  const random = crypto.getRandomValues(new Uint32Array(12));
  const chars = Array.from(random, (n) => PASSWORD_CHARS[n % PASSWORD_CHARS.length]).join('');
  return chars.match(/.{4}/g).join('-');
}

function status(user) {
  if (user.status === 'locked') return ['danger', 'Đã khoá'];
  if (user.status === 'invited') return ['warning', 'Chờ đặt mật khẩu'];
  if (!user.hasPassword) return ['warning', 'Chờ đặt lại mật khẩu'];
  return ['success', 'Đang hoạt động'];
}

function UserForm({ user, isSelf, onClose, onSaved, onCreated }) {
  const [form, setForm] = useState({
    fullName: user?.fullName ?? '',
    email: user?.email ?? '',
    role: user?.role ?? 'editor',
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
        const password = generatePassword();
        const result = await api('/admin/users', { method: 'POST', body: { ...form, password } });
        onCreated({ ...result.user, password });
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
          <p className="form-text">Hệ thống tự tạo mật khẩu và hiện ra sau khi cấp, để bạn chép gửi cho người dùng.</p>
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

// Hiện thông tin đăng nhập của tài khoản vừa cấp. Máy chủ chỉ lưu mã băm nên không xem lại được.
function NewAccountDialog({ account, onClose }) {
  const [copied, setCopied] = useState('');
  const [error, setError] = useState('');
  const loginUrl = `${window.location.origin}/quan-tri/dang-nhap`;
  const everything = [
    'Tài khoản quản trị website MEDI-LINK',
    `Đăng nhập tại: ${loginUrl}`,
    `Email: ${account.email}`,
    `Mật khẩu: ${account.password}`,
  ].join('\n');

  const copy = async (key, text) => {
    setError('');
    try {
      await navigator.clipboard.writeText(text);
      setCopied(key);
    } catch {
      setCopied('');
      setError('Trình duyệt không cho chép tự động. Hãy bôi đen mật khẩu và chép.');
    }
  };

  const copyButton = (key, text, label, tone) => (
    <button type="button" className={`btn btn-${tone}`} onClick={() => copy(key, text)}>
      {copied === key ? 'Đã chép ✓' : label}
    </button>
  );

  return (
    <Modal title="Đã tạo tài khoản" onClose={onClose}>
      <p>
        Chép thông tin này gửi cho <strong>{account.fullName}</strong> qua kênh riêng.
      </p>
      <TextInput label="Email" value={account.email} onChange={() => {}} readOnly />
      <TextInput
        label="Mật khẩu"
        value={account.password}
        onChange={() => {}}
        onFocus={(e) => e.target.select()}
        readOnly
      />
      <Alert kind="warning">
        Mật khẩu chỉ hiện lần này. Đóng hộp rồi mà quên chép thì bấm "Đặt mật khẩu" để đặt mật khẩu khác.
      </Alert>
      <Alert>{error}</Alert>
      <div className="d-flex flex-wrap justify-content-end gap-2">
        {copyButton('password', account.password, 'Chép mật khẩu', 'outline-primary')}
        {copyButton('all', everything, 'Chép cả thông tin đăng nhập', 'primary')}
        <button type="button" className="btn btn-outline-secondary" onClick={onClose}>
          Đóng
        </button>
      </div>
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
        text: `Đã đặt mật khẩu cho ${user.email}. Hãy đưa mật khẩu cho người dùng qua kênh riêng.`,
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
        thiết bị.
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
  const [created, setCreated] = useState(null);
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
          ? { kind: 'warning', text: 'CHƯA gửi được email. Hãy bấm "Đặt mật khẩu" để người đó đăng nhập được.' }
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
      {created && <NewAccountDialog account={created} onClose={() => setCreated(null)} />}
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
          onCreated={async (account) => {
            setEditing(null);
            setCreated(account);
            setMessage({ kind: 'success', text: `Đã tạo tài khoản ${account.email}.` });
            await state.reload();
          }}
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
