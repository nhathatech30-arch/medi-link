// Cuộn trang khi điều hướng: URL có #id → cuộn tới section đó, đổi trang không có # → lên đầu trang.
// (scroll-padding-top trong _base.scss chừa chỗ cho header dính.)
import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

export default function ScrollManager() {
  const { pathname, hash, key } = useLocation();

  useEffect(() => {
    if (!hash) {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
      return undefined;
    }
    // Đợi trang mới render xong rồi mới tìm section.
    const id = decodeURIComponent(hash.slice(1));
    const frame = requestAnimationFrame(() => {
      document.getElementById(id)?.scrollIntoView({ block: 'start' });
    });
    return () => cancelAnimationFrame(frame);
  }, [pathname, hash, key]);

  return null;
}
