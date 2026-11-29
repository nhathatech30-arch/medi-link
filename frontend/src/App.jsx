import { Routes, Route } from 'react-router-dom';
import MainLayout from '@core/layout/MainLayout.jsx';
import HomePage from './pages/HomePage.jsx';
import AboutPage from './pages/AboutPage.jsx';
import CenterPage from './pages/CenterPage.jsx';
import AcademyPage from './pages/AcademyPage.jsx';
import PartnersPage from './pages/PartnersPage.jsx';
import ContactPage from './pages/ContactPage.jsx';

export default function App() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/ve-medi-link" element={<AboutPage />} />
        <Route path="/center" element={<CenterPage />} />
        <Route path="/academy" element={<AcademyPage />} />
        <Route path="/doi-tac" element={<PartnersPage />} />
        <Route path="/lien-he" element={<ContactPage />} />
      </Route>
    </Routes>
  );
}
