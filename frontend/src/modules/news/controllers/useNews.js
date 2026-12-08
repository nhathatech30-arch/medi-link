// C – trang Tin tức. Chữ của trang sửa ở trang quản trị (mục Tin tức), không có thì dùng nội dung mặc định
// trong news.model.js. Bài viết là các sự kiện đặt ở Trang chủ hoặc Về MEDI-LINK (mục Sự kiện).
import { useMemo, useState } from 'react';
import { useBlock } from '@core/content/ContentProvider.jsx';
import { useEvents } from '@modules/events/controllers/useEvents.js';
import { NEWS_PER_PAGE, newsAllLabel, newsContact, newsExplore, newsHero, newsSection, newsTabs } from '../models/news.model.js';
import { matchesField } from '../models/newsFilter.js';

export const ALL_TAB_ID = 'tat-ca';

// Giá trị mặc định theo đúng hình dạng khối ở trang quản trị.
const heroBlock = {
  breadcrumbHome: newsHero.breadcrumb[0].label,
  breadcrumbCurrent: newsHero.breadcrumb[1].label,
  title: newsHero.title,
  description: newsHero.description,
};
const tabsBlock = { allLabel: newsAllLabel, items: newsTabs.map((tab) => ({ ...tab, hidden: false })) };
const exploreBlock = { title: newsExplore.title, links: newsExplore.links };

export function useNewsHero() {
  const block = useBlock('news', 'hero', heroBlock);
  return {
    background: newsHero.background,
    breadcrumb: [{ label: block.breadcrumbHome, href: '/' }, { label: block.breadcrumbCurrent }],
    title: block.title,
    description: block.description,
  };
}

// Mọi sự kiện đang hiện: Trang chủ trước (theo thứ tự admin xếp), rồi sự kiện chỉ có ở Về MEDI-LINK. Bỏ trùng.
function useNewsEvents() {
  const home = useEvents('home');
  const about = useEvents('about');
  return useMemo(() => {
    const seen = new Set();
    const items = [...home.items, ...about.items].filter((item) => !seen.has(item.id) && seen.add(item.id));
    return { items, imagePlaceholder: home.imagePlaceholder };
  }, [home, about]);
}

export function useNews() {
  const { items, imagePlaceholder } = useNewsEvents();
  const section = useBlock('news', 'texts', newsSection);
  const tabsData = useBlock('news', 'tabs', tabsBlock);
  const explore = useBlock('news', 'explore', exploreBlock);
  const contact = useBlock('news', 'contact', newsContact);

  const tabs = useMemo(
    () => [{ id: ALL_TAB_ID, label: tabsData.allLabel }, ...tabsData.items.filter((tab) => !tab.hidden)],
    [tabsData],
  );
  const [chosen, setChosen] = useState(ALL_TAB_ID);
  const [page, setPage] = useState(1);

  const [featured, ...rest] = items;
  const tab = tabs.find((t) => t.id === chosen) ?? tabs[0]; // tab vừa bị ẩn / xoá thì về tab đầu
  const matched = rest.filter((item) => matchesField(item.meta, tab.field));
  const pageCount = Math.max(1, Math.ceil(matched.length / NEWS_PER_PAGE));
  const current = Math.min(page, pageCount);

  return {
    featured,
    imagePlaceholder,
    section,
    tabs,
    explore,
    contact,
    articles: matched.slice((current - 1) * NEWS_PER_PAGE, current * NEWS_PER_PAGE),
    tabId: tab.id,
    selectTab: (id) => {
      setChosen(id);
      setPage(1);
    },
    page: current,
    pageCount,
    setPage,
  };
}
