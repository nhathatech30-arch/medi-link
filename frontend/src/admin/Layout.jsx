// Khung trang quản trị: menu theo trang bên trái (trên điện thoại nằm trên cùng).
import { useState } from 'react';
import { Link, Navigate, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { brand } from '@core/config/site.js';
import { useAuth } from './auth.jsx';
import { LINK_LIST_ID, LINK_SUGGESTIONS } from './linkSuggestions.js';
import { ChangeRequiredPage } from './pages/AuthPages.jsx';
import { SITE_PAGES } from './sitePages.js';
import { useConfirm, useDirtyRegistry } from './ui.jsx';

export default function Layout() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const confirm = useConfirm();
  const dirty = useDirtyRegistry();
  const [error, setError] = useState('');

  if (!user) {
    return (
      <Navigate to="/quan-tri/dang-nhap" replace state={{ from: `${location.pathname}${location.search}` }} />
    );
  }

  const canLeave = async () => {
    if (!dirty.any()) return true;
    const ok = await confirm({
      title: 'Chưa lưu thay đổi',
      text: 'Rời trang sẽ bỏ phần đang sửa dở.',
      action: 'Bỏ và rời trang',
      danger: true,
    });
    if (ok) dirty.clear();
    return ok;
  };

  // Hỏi lại trước khi đổi trang nếu còn phần chưa lưu.
  const guard = (to) => async (e) => {
    if (!dirty.any()) return;
    e.preventDefault();
    // Bấm lại đúng trang đang mở thì giữ nguyên.
    if (location.pathname !== to && (await canLeave())) navigate(to);
  };

  const signOut = async () => {
    if (!(await canLeave())) return;
    setError('');
    try {
      await logout();
    } catch (err) {
      setError(err.message);
    }
  };

  const item = (to, label) => (
    <li key={to}>
      <NavLink to={to} className="adm-nav__link" onClick={guard(to)}>
        {label}
      </NavLink>
    </li>
  );

  if (user.mustChangePassword) return <ChangeRequiredPage onLogout={signOut} logoutError={error} />;

  const pageItems = (group) =>
    Object.entries(SITE_PAGES)
      .filter(([, page]) => page.group === group)
      .map(([id, page]) => item(`/quan-tri/trang/${id}`, page.label));

  return (
    <div className="adm">
      {/* Gợi ý cho mọi ô nhập liên kết trong trang quản trị. */}
      <datalist id={LINK_LIST_ID}>
        {LINK_SUGGESTIONS.map(([value, label]) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </datalist>
      <aside className="adm-side">
        <Link to="/quan-tri" className="adm-side__brand" onClick={guard('/quan-tri')}>
          <img src={brand.logo} alt="" width="36" height="36" />
          <span>{brand.name} · Quản trị</span>
        </Link>
        <nav aria-label="Menu quản trị">
          <p className="adm-nav__title">Trang website</p>
          <ul className="adm-nav">{pageItems(undefined)}</ul>
          <p className="adm-nav__title">Danh mục</p>
          <ul className="adm-nav">{pageItems('catalog')}</ul>
          <p className="adm-nav__title">Sự kiện &amp; Video</p>
          <ul className="adm-nav">
            {item('/quan-tri/su-kien', 'Sự kiện')}
            {item('/quan-tri/video', 'Video')}
          </ul>
          <p className="adm-nav__title">Hướng dẫn</p>
          <ul className="adm-nav">
            {item('/quan-tri/duong-dan', 'Đường dẫn các trang')}
            {item('/quan-tri/quy-dinh', 'Quy định nội dung')}
          </ul>
          <p className="adm-nav__title">Hệ thống</p>
          <ul className="adm-nav">
            {user.role === 'admin' && item('/quan-tri/tai-khoan', 'Tài khoản')}
            {item('/quan-tri/tai-khoan-cua-toi', 'Tài khoản của tôi')}
          </ul>
        </nav>
        <div className="adm-side__user">
          <span>{user.fullName}</span>
          <button type="button" className="btn btn-sm btn-outline-light" onClick={signOut}>
            Đăng xuất
          </button>
          {error && <small className="text-warning">{error}</small>}
        </div>
      </aside>
      <main className="adm-main">
        <Outlet />
      </main>
    </div>
  );
}
