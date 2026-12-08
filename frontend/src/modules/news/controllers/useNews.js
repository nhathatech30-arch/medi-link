// C – trang Tin tức: bài đầu danh sách là "Tin nổi bật", các bài còn lại lọc theo lĩnh vực và chia trang.
import { useState } from 'react';
import { useEvents } from '@modules/events/controllers/useEvents.js';
import { NEWS_PER_PAGE, newsTabs } from '../models/news.model.js';

// So lĩnh vực không phân biệt hoa thường, "&" / "và", khoảng trắng thừa.
const normalize = (text) =>
  text
    .normalize('NFC')
    .toLowerCase()
    .replace(/&|(?<=\s)và(?=\s)/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

// Nhãn là ô chữ tự do, dạng "2026 · Câu chuyện" hoặc "2026.Câu chuyện": bỏ phần năm, còn lại là lĩnh vực.
const fieldOf = (meta = '') => normalize(meta.replace(/^\s*\d{4}\s*[·•.,:|–-]?/, ''));

export function useNews() {
  const { items, imagePlaceholder } = useEvents('home');
  const [tabId, setTabId] = useState(newsTabs[0].id);
  const [page, setPage] = useState(1);

  const [featured, ...rest] = items;
  const { field } = newsTabs.find((tab) => tab.id === tabId);
  const matched = field ? rest.filter((item) => fieldOf(item.meta) === normalize(field)) : rest;
  const pageCount = Math.max(1, Math.ceil(matched.length / NEWS_PER_PAGE));
  const current = Math.min(page, pageCount);

  return {
    featured,
    imagePlaceholder,
    articles: matched.slice((current - 1) * NEWS_PER_PAGE, current * NEWS_PER_PAGE),
    tabId,
    selectTab: (id) => {
      setTabId(id);
      setPage(1);
    },
    page: current,
    pageCount,
    setPage,
  };
}
