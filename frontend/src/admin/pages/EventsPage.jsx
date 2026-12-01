// Mục "Sự kiện": quản lý sự kiện của Trang chủ và Về MEDI-LINK, mỗi trang một tab với thứ tự riêng.
import { useSearchParams } from 'react-router-dom';
import EventsTab from '../events/EventsTab.jsx';
import { SITE_PAGES } from '../sitePages.js';

const PAGES = ['home', 'about'];

export default function EventsPage() {
  const [params, setParams] = useSearchParams();
  const wanted = params.get('trang');
  const page = PAGES.includes(wanted) ? wanted : PAGES[0];

  return (
    <>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <h1 className="h3 m-0">Sự kiện</h1>
        <a href={SITE_PAGES[page].url} target="_blank" rel="noreferrer">
          Xem trang trên website ↗
        </a>
      </div>
      <ul className="nav nav-tabs mb-3" role="tablist">
        {PAGES.map((id) => (
          <li key={id} className="nav-item" role="presentation">
            <button
              type="button"
              role="tab"
              aria-selected={id === page}
              className={`nav-link${id === page ? ' active' : ''}`}
              onClick={() => setParams({ trang: id })}
            >
              {SITE_PAGES[id].label}
            </button>
          </li>
        ))}
      </ul>
      <div role="tabpanel">
        <EventsTab key={page} page={page} />
      </div>
    </>
  );
}
