// Một trang trên menu quản trị, chia theo tab.
import { Navigate, useParams, useSearchParams } from 'react-router-dom';
import RequestsTab from '../contact/RequestsTab.jsx';
import ContentTab from '../content/ContentTab.jsx';
import MediaTab from '../media/MediaTab.jsx';
import ArticlesTab from '../news/ArticlesTab.jsx';
import PartnersTab from '../partners/PartnersTab.jsx';
import { SITE_PAGES } from '../sitePages.js';
import { useConfirm, useDirtyRegistry } from '../ui.jsx';

// Header & Footer: mỗi tab chỉ hiện các khối thuộc phần đó.
const HeaderTab = ({ page }) => <ContentTab page={page} keys={['brand', 'header']} />;
const FooterTab = ({ page }) => <ContentTab page={page} keys={['footer', 'company']} />;

const TABS = {
  header: ['Header', HeaderTab],
  footer: ['Footer', FooterTab],
  content: ['Nội dung', ContentTab],
  articles: ['Bài viết', ArticlesTab],
  media: ['Hình ảnh', MediaTab],
  partners: ['Đối tác', PartnersTab],
  requests: ['Yêu cầu', RequestsTab],
};

function Page({ page, config }) {
  const [params, setParams] = useSearchParams();
  const wanted = params.get('tab');
  const active = config.tabs.includes(wanted) ? wanted : config.tabs[0];
  const confirm = useConfirm();
  const dirty = useDirtyRegistry();
  const Tab = TABS[active][1];

  const open = async (tab) => {
    if (tab === active) return;
    if (dirty.any()) {
      const ok = await confirm({
        title: 'Chưa lưu thay đổi',
        text: 'Chuyển tab sẽ bỏ phần đang sửa dở.',
        action: 'Bỏ và chuyển',
        danger: true,
      });
      if (!ok) return;
      dirty.clear();
    }
    setParams({ tab });
  };

  return (
    <>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <h1 className="h3 m-0">{config.label}</h1>
        <a href={config.url} target="_blank" rel="noreferrer">
          Xem trang trên website ↗
        </a>
      </div>
      <ul className="nav nav-tabs mb-3" role="tablist">
        {config.tabs.map((tab) => (
          <li key={tab} className="nav-item" role="presentation">
            <button
              type="button"
              role="tab"
              aria-selected={tab === active}
              className={`nav-link${tab === active ? ' active' : ''}`}
              onClick={() => open(tab)}
            >
              {TABS[tab][0]}
            </button>
          </li>
        ))}
      </ul>
      <div role="tabpanel">
        <Tab page={page} />
      </div>
    </>
  );
}

export default function SitePage() {
  const { page } = useParams();
  const config = SITE_PAGES[page];
  if (!config) return <Navigate to="/quan-tri" replace />;
  // `key`: đổi trang thì dựng lại, không mang dữ liệu trang cũ sang.
  return <Page key={page} page={page} config={config} />;
}
