// Tab "Bài viết" của mục Tin tức: cho thấy đúng những bài mà trang /tin-tuc đang hiện và chúng thuộc tab nào.
// Bài viết là các sự kiện đặt ở Trang chủ hoặc Về MEDI-LINK; muốn thêm, sửa, ẩn, sắp xếp thì làm ở mục Sự kiện.
import { Link } from 'react-router-dom';
import { newsAllLabel, newsTabs } from '@modules/news/models/news.model.js';
import { fieldOf, matchesField } from '@modules/news/models/newsFilter.js';
import { api } from '../api.js';
import { LoadState, useLoad } from '../ui.jsx';

const PLACES = { home: 'Trang chủ', about: 'Về MEDI-LINK' };

// Đọc đúng dữ liệu công khai mà website đọc: cùng thứ tự, cùng việc bỏ sự kiện đã ẩn.
async function loadArticles() {
  const [home, about, news] = await Promise.all(['home', 'about', 'news'].map((page) => api(`/public/pages/${page}`)));
  const byId = new Map();
  [['home', home], ['about', about]].forEach(([place, data]) => {
    (data.events ?? []).forEach((event) => {
      const found = byId.get(event.id) ?? { ...event, places: [] };
      found.places.push(PLACES[place]);
      byId.set(event.id, found);
    });
  });
  const tabs = news.blocks?.tabs ?? { allLabel: newsAllLabel, items: newsTabs };
  return { items: [...byId.values()], tabs };
}

export default function ArticlesTab() {
  const state = useLoad(loadArticles, []);

  return (
    <LoadState {...state}>
      {state.data && <Articles {...state.data} />}
    </LoadState>
  );
}

function Articles({ items, tabs }) {
  const [featured, ...rest] = items;
  const visibleTabs = tabs.items.filter((tab) => !tab.hidden);
  const counts = visibleTabs.map((tab) => ({ ...tab, count: rest.filter((item) => matchesField(item.meta, tab.field)).length }));
  // Bài có lĩnh vực nhưng không tab nào nhận: chỉ hiện ở tab hiện tất cả.
  const orphans = rest.filter((item) => fieldOf(item.meta) && !visibleTabs.some((tab) => matchesField(item.meta, tab.field)));

  return (
    <>
      <p>
        Bài viết của trang Tin tức là các <strong>sự kiện đang hiện ở Trang chủ hoặc Về MEDI-LINK</strong>. Bài đầu tiên
        là <strong>Tin nổi bật</strong>. Thêm, sửa, ẩn hoặc đổi thứ tự bài ở mục{' '}
        <Link to="/quan-tri/su-kien">Sự kiện</Link>; chữ của trang ở tab <strong>Nội dung</strong>.
      </p>

      {items.length === 0 ? (
        <div className="alert alert-warning">
          Chưa có sự kiện nào đang hiện. <Link to="/quan-tri/su-kien">Tạo sự kiện</Link>.
        </div>
      ) : (
        <div className="card card-body mb-3">
          <div className="fw-semibold mb-2">Số bài theo tab</div>
          <ul className="list-inline mb-0">
            <li className="list-inline-item">
              <span className="badge text-bg-primary">{tabs.allLabel}</span> {rest.length} bài
              <span className="text-secondary"> + 1 nổi bật</span>
            </li>
            {counts.map((tab) => (
              <li className="list-inline-item" key={tab.id}>
                <span className="badge text-bg-secondary">{tab.label}</span> {tab.count} bài
              </li>
            ))}
          </ul>
          {orphans.length > 0 && (
            <div className="small text-warning-emphasis mt-2" role="status">
              {orphans.length} bài có lĩnh vực chưa có tab riêng (
              {[...new Set(orphans.map((item) => item.meta))].join('; ')}), nên chỉ hiện ở tab "{tabs.allLabel}". Thêm
              tab ở khối "Tab lọc bài viết" nếu muốn.
            </div>
          )}
        </div>
      )}

      <ul className="list-group">
        {items.map((item, i) => (
          <li key={item.id} className="list-group-item adm-row">
            <div className="adm-row__thumb">
              {item.image ? <img src={item.image.src} alt="" /> : <span>Chưa có ảnh</span>}
            </div>
            <div className="adm-row__main">
              <strong>{item.title}</strong>
              <div className="small text-secondary">
                {item.meta || 'Chưa có nhãn'} · Hiện ở: {item.places.join(', ')}
              </div>
              {i === 0 && <span className="badge text-bg-warning">Tin nổi bật</span>}
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
