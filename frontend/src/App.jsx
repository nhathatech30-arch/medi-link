import { Routes, Route } from 'react-router-dom';
import MainLayout from '@core/layout/MainLayout.jsx';
import HomePage from './pages/HomePage.jsx';
import AboutPage from './pages/AboutPage.jsx';

export default function App() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/ve-medi-link" element={<AboutPage />} />
      </Route>
    </Routes>
  );
}
