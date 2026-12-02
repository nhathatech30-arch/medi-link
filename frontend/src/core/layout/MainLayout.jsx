import { Outlet } from 'react-router-dom';
import Header from './Header.jsx';
import Footer from './Footer.jsx';
import ScrollManager from './ScrollManager.jsx';
import { useContentStyles } from '@core/content/useContentStyles.js';
import { useBrandNoBreak } from '@core/hooks/useBrandNoBreak.js';
import './layout.scss';

export default function MainLayout() {
  useBrandNoBreak();
  useContentStyles();

  return (
    <>
      <ScrollManager />
      <Header />
      <main>
        <Outlet />
      </main>
      <Footer />
    </>
  );
}
