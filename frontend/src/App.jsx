import { lazy, Suspense } from 'react';
import { Routes, Route } from 'react-router-dom';
import { ContentProvider } from '@core/content/ContentProvider.jsx';
import MainLayout from '@core/layout/MainLayout.jsx';
import HomePage from './pages/HomePage.jsx';
import AboutPage from './pages/AboutPage.jsx';
import CenterPage from './pages/CenterPage.jsx';
import AcademyPage from './pages/AcademyPage.jsx';
import PartnersPage from './pages/PartnersPage.jsx';
import ContactPage from './pages/ContactPage.jsx';
import NewsPage from './pages/NewsPage.jsx';

// Trang quản trị nạp riêng, khách xem website không phải tải.
const AdminApp = lazy(() => import('./admin/AdminApp.jsx'));

export default function App() {
  return (
    <Routes>
      <Route
        path="/quan-tri/*"
        element={
          <Suspense fallback={null}>
            <AdminApp />
          </Suspense>
        }
      />
      <Route
        element={
          <ContentProvider>
            <MainLayout />
          </ContentProvider>
        }
      >
        <Route path="/" element={<HomePage />} />
        <Route path="/ve-medi-link" element={<AboutPage />} />
        <Route path="/center" element={<CenterPage />} />
        <Route path="/academy" element={<AcademyPage />} />
        <Route path="/doi-tac" element={<PartnersPage />} />
        <Route path="/lien-he" element={<ContactPage />} />
        <Route path="/tin-tuc" element={<NewsPage />} />
      </Route>
    </Routes>
  );
}
