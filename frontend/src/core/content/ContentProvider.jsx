// Nội dung website lấy từ backend (GET /api/public/pages/:page).
// Tải một lần khi mở website công khai; trang nào lỗi hoặc quá lâu thì dùng nội dung mặc định
// trong modules/*/models, nên backend tắt website vẫn hiện bình thường.
import { createContext, useContext, useEffect, useMemo, useState } from 'react';

const PAGES = ['layout', 'home', 'about', 'center', 'partners', 'contact', 'news'];
const TIMEOUT_MS = 3000;

const ContentContext = createContext({});

async function loadPage(page, signal) {
  const res = await fetch(`/api/public/pages/${page}`, { signal, headers: { Accept: 'application/json' } });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = await res.json();
  // Chưa nạp dữ liệu ban đầu (không có khối nào) thì coi như chưa có nội dung.
  if (!data?.blocks || Object.keys(data.blocks).length === 0) throw new Error('Chưa có nội dung');
  return data;
}

export function ContentProvider({ children }) {
  const [pages, setPages] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
    let active = true;

    Promise.allSettled(PAGES.map((page) => loadPage(page, controller.signal))).then((results) => {
      clearTimeout(timer);
      if (!active) return;
      const loaded = {};
      results.forEach((r, i) => {
        if (r.status === 'fulfilled') loaded[PAGES[i]] = r.value;
      });
      setPages(loaded);
    });

    return () => {
      active = false;
      clearTimeout(timer);
      controller.abort();
    };
  }, []);

  // Chờ một nhịp để không chớp nội dung cũ rồi mới đổi sang nội dung mới.
  if (!pages) return null;
  return <ContentContext.Provider value={pages}>{children}</ContentContext.Provider>;
}

// Dữ liệu công khai của một trang (undefined nếu không tải được).
export function usePageData(page) {
  return useContext(ContentContext)[page];
}

// Các ô chữ có cỡ chữ / màu riêng (khối nào cũng có thể gửi kèm `$styled`), để useContentStyles áp lên trang.
export function useStyledTexts() {
  const pages = useContext(ContentContext);
  return useMemo(
    () =>
      Object.entries(pages).flatMap(([pageId, page]) =>
        Object.values(page.blocks ?? {}).flatMap((block) => (block.$styled ?? []).map((s) => ({ ...s, page: pageId }))),
      ),
    [pages],
  );
}

// Một khối nội dung: dữ liệu từ API đè lên nội dung mặc định.
// `fallback` phải là hằng số khai báo ngoài component.
export function useBlock(page, key, fallback) {
  const remote = usePageData(page)?.blocks[key];
  return useMemo(() => (remote ? { ...fallback, ...remote } : fallback), [remote, fallback]);
}
