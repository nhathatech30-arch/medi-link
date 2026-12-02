// Trang quản trị (/quan-tri) — nạp riêng, không dùng đầu và chân trang công khai.
import { useEffect } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { useDocumentTitle } from '@core/hooks/useDocumentTitle.js';
import { AuthProvider, useAuth } from './auth.jsx';
import Layout from './Layout.jsx';
import AccountPage from './pages/AccountPage.jsx';
import { ForgotPage, LoginPage, SetPasswordPage } from './pages/AuthPages.jsx';
import EventsPage from './pages/EventsPage.jsx';
import LinksPage from './pages/LinksPage.jsx';
import RulesPage from './pages/RulesPage.jsx';
import SitePage from './pages/SitePage.jsx';
import UsersPage from './pages/UsersPage.jsx';
import VideoPage from './pages/VideoPage.jsx';
import { Alert, ConfirmProvider, DirtyProvider, Spinner } from './ui.jsx';
import './admin.scss';

function AdminOnly({ children }) {
  const { user } = useAuth();
  return user.role === 'admin' ? children : <Navigate to="/quan-tri" replace />;
}

function AdminRoutes() {
  const { user, error, retry } = useAuth();
  if (user === undefined) {
    return error ? (
      <div className="container py-5">
        <Alert>
          {error}{' '}
          <button type="button" className="btn btn-sm btn-outline-danger ms-2" onClick={retry}>
            Thử lại
          </button>
        </Alert>
      </div>
    ) : (
      <Spinner />
    );
  }

  return (
    <Routes>
      <Route path="dang-nhap" element={<LoginPage />} />
      <Route path="quen-mat-khau" element={<ForgotPage />} />
      <Route path="dat-mat-khau" element={<SetPasswordPage />} />
      <Route element={<Layout />}>
        <Route index element={<Navigate to="/quan-tri/trang/home" replace />} />
        <Route path="trang/:page" element={<SitePage />} />
        <Route path="su-kien" element={<EventsPage />} />
        <Route path="video" element={<VideoPage />} />
        <Route path="duong-dan" element={<LinksPage />} />
        <Route path="quy-dinh" element={<RulesPage />} />
        <Route
          path="tai-khoan"
          element={
            <AdminOnly>
              <UsersPage />
            </AdminOnly>
          }
        />
        <Route path="tai-khoan-cua-toi" element={<AccountPage />} />
        <Route path="*" element={<Navigate to="/quan-tri" replace />} />
      </Route>
    </Routes>
  );
}

export default function AdminApp() {
  useDocumentTitle('Quản trị | MEDI-LINK');

  // Trang quản trị dùng cỡ chữ gốc 100% (website công khai thu còn 85% trên màn rộng).
  useEffect(() => {
    document.documentElement.classList.add('adm-root');
    document.documentElement.setAttribute('translate', 'no'); // không để trình duyệt dịch trang quản trị
    return () => {
      document.documentElement.classList.remove('adm-root');
      document.documentElement.removeAttribute('translate');
    };
  }, []);

  return (
    <AuthProvider>
      <ConfirmProvider>
        <DirtyProvider>
          <AdminRoutes />
        </DirtyProvider>
      </ConfirmProvider>
    </AuthProvider>
  );
}
