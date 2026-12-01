// Đăng nhập, quên mật khẩu, đặt mật khẩu từ link trong email.
import { useState } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { brand } from '@core/config/site.js';
import { api } from '../api.js';
import { useAuth } from '../auth.jsx';
import { Alert, LoadState, TextInput, useLoad } from '../ui.jsx';

export const PASSWORD_HINT = 'Ít nhất 10 ký tự.';

function AuthCard({ title, children }) {
  return (
    <main className="adm-auth">
      <div className="card shadow-sm adm-auth__card">
        <div className="card-body p-4">
          <div className="text-center mb-3">
            <img src={brand.logo} alt="" width="52" height="52" />
            <div className="fw-bold text-primary">{brand.name} · Quản trị</div>
          </div>
          <h1 className="h4 mb-3">{title}</h1>
          {children}
        </div>
      </div>
    </main>
  );
}

function useSubmit(work) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [errors, setErrors] = useState({});
  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    setErrors({});
    try {
      await work();
    } catch (err) {
      setError(err.message);
      setErrors(err.fields ?? {});
    } finally {
      setBusy(false);
    }
  };
  return { busy, error, errors, submit };
}

export function LoginPage() {
  const { user, login } = useAuth();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const form = useSubmit(() => login(email, password));

  if (user) return <Navigate to={location.state?.from ?? '/quan-tri'} replace />;

  return (
    <AuthCard title="Đăng nhập">
      <Alert>{form.error}</Alert>
      <form onSubmit={form.submit} noValidate>
        <TextInput label="Email" type="email" autoComplete="username" value={email} onChange={setEmail} error={form.errors.email} />
        <TextInput
          label="Mật khẩu"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={setPassword}
          error={form.errors.password}
        />
        <button type="submit" className="btn btn-primary w-100" disabled={form.busy}>
          {form.busy ? 'Đang đăng nhập…' : 'Đăng nhập'}
        </button>
      </form>
      <p className="text-center mt-3 mb-0">
        <Link to="/quan-tri/quen-mat-khau">Quên mật khẩu?</Link>
      </p>
    </AuthCard>
  );
}

export function ForgotPage() {
  const [email, setEmail] = useState('');
  const [done, setDone] = useState('');
  const form = useSubmit(async () => {
    setDone((await api('/auth/forgot', { method: 'POST', body: { email } })).message);
  });

  return (
    <AuthCard title="Quên mật khẩu">
      {done ? (
        <Alert kind="success">{done}</Alert>
      ) : (
        <>
          <Alert>{form.error}</Alert>
          <form onSubmit={form.submit} noValidate>
            <TextInput
              label="Email đăng nhập"
              type="email"
              autoComplete="username"
              value={email}
              onChange={setEmail}
              error={form.errors.email}
            />
            <button type="submit" className="btn btn-primary w-100" disabled={form.busy}>
              {form.busy ? 'Đang gửi…' : 'Gửi link đặt mật khẩu'}
            </button>
          </form>
        </>
      )}
      <p className="text-center mt-3 mb-0">
        <Link to="/quan-tri/dang-nhap">Về trang đăng nhập</Link>
      </p>
    </AuthCard>
  );
}

// Đang dùng mật khẩu tạm (do Admin đặt): phải đổi xong mới vào được trang quản trị.
export function ChangeRequiredPage({ onLogout, logoutError }) {
  const { user, setUser } = useAuth();
  const [value, setValue] = useState({ currentPassword: '', password: '', again: '' });
  const form = useSubmit(async () => {
    if (value.password !== value.again) throw mismatch();
    await api('/auth/password/change', {
      method: 'POST',
      body: { currentPassword: value.currentPassword, newPassword: value.password },
    });
    setUser({ ...user, mustChangePassword: false });
  });

  return (
    <AuthCard title="Đổi mật khẩu tạm">
      <p>
        Tài khoản <strong>{user.email}</strong> đang dùng mật khẩu tạm. Hãy đặt mật khẩu của riêng bạn để tiếp tục.
      </p>
      <Alert>{form.error || logoutError}</Alert>
      <form onSubmit={form.submit} noValidate>
        <input type="email" name="username" autoComplete="username" value={user.email} readOnly hidden />
        <TextInput
          label="Mật khẩu tạm"
          type="password"
          autoComplete="current-password"
          value={value.currentPassword}
          onChange={(currentPassword) => setValue({ ...value, currentPassword })}
          error={form.errors.currentPassword}
        />
        <NewPasswordFields value={value} onChange={setValue} errors={form.errors} errorKey="newPassword" />
        <button type="submit" className="btn btn-primary w-100" disabled={form.busy}>
          {form.busy ? 'Đang lưu…' : 'Đổi mật khẩu'}
        </button>
      </form>
      <button type="button" className="btn btn-link w-100 mt-2" onClick={onLogout}>
        Đăng xuất
      </button>
    </AuthCard>
  );
}

// Hai ô mật khẩu mới + kiểm nhập lại.
export function NewPasswordFields({ value, onChange, errors, errorKey }) {
  return (
    <>
      <TextInput
        label="Mật khẩu mới"
        type="password"
        autoComplete="new-password"
        hint={PASSWORD_HINT}
        value={value.password}
        onChange={(password) => onChange({ ...value, password })}
        error={errors[errorKey]}
      />
      <TextInput
        label="Nhập lại mật khẩu mới"
        type="password"
        autoComplete="new-password"
        value={value.again}
        onChange={(again) => onChange({ ...value, again })}
        error={errors.again}
      />
    </>
  );
}

export function mismatch() {
  return Object.assign(new Error('Hai lần nhập mật khẩu chưa giống nhau.'), {
    fields: { again: 'Chưa giống mật khẩu ở trên.' },
  });
}

function SetPasswordForm({ token, info }) {
  const { setUser } = useAuth();
  const [value, setValue] = useState({ password: '', again: '' });
  const [done, setDone] = useState(false);
  const form = useSubmit(async () => {
    if (value.password !== value.again) throw mismatch();
    await api('/auth/password/set', { method: 'POST', body: { token, password: value.password } });
    setUser(null);
    setDone(true);
  });

  if (done) {
    return (
      <>
        <Alert kind="success">Đã đặt mật khẩu. Bạn có thể đăng nhập ngay.</Alert>
        <Link className="btn btn-primary w-100" to="/quan-tri/dang-nhap">
          Đăng nhập
        </Link>
      </>
    );
  }

  return (
    <>
      <p>
        Tài khoản <strong>{info.email}</strong> ({info.fullName})
      </p>
      <Alert>{form.error}</Alert>
      <form onSubmit={form.submit} noValidate>
        <input type="email" name="username" autoComplete="username" value={info.email} readOnly hidden />
        <NewPasswordFields value={value} onChange={setValue} errors={form.errors} errorKey="password" />
        <button type="submit" className="btn btn-primary w-100" disabled={form.busy}>
          {form.busy ? 'Đang lưu…' : 'Đặt mật khẩu'}
        </button>
      </form>
    </>
  );
}

export function SetPasswordPage() {
  const { hash } = useLocation();
  const token = new URLSearchParams(hash.slice(1)).get('token') ?? '';
  const state = useLoad(() => api('/auth/password/check', { method: 'POST', body: { token } }), [token]);

  return (
    <AuthCard title="Đặt mật khẩu">
      {state.error ? (
        <>
          <Alert>{state.error}</Alert>
          <Link className="btn btn-outline-primary w-100" to="/quan-tri/quen-mat-khau">
            Yêu cầu link mới
          </Link>
        </>
      ) : (
        <LoadState {...state}>{state.data && <SetPasswordForm key={token} token={token} info={state.data} />}</LoadState>
      )}
    </AuthCard>
  );
}
