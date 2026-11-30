// Mục "Video": các khối video của website (khối nội dung có section 'video') và thư viện video đã tải.
import { useCallback, useState } from 'react';
import { api } from '../api.js';
import BlockEditor from '../content/BlockEditor.jsx';
import { MediaCard } from '../media/MediaTab.jsx';
import { SITE_PAGES } from '../sitePages.js';
import { LoadState, useLoad } from '../ui.jsx';

const SOURCES = ['home', 'about'];
const TITLES = {
  'home/video': 'Video ở Trang chủ',
  'about/banner': 'Video / ảnh banner ở trang Về MEDI-LINK',
};

async function loadBlocks() {
  const pages = await Promise.all(SOURCES.map((page) => api(`/admin/pages/${page}`)));
  return {
    // Chỉ lấy khối thuộc đúng trang đó, tránh lặp khối dùng chung.
    blocks: pages.flatMap((p) => p.blocks.filter((b) => b.section === 'video' && b.page === p.page)),
    media: Object.assign({}, ...pages.map((p) => p.media)),
  };
}

export default function VideoPage() {
  const blocks = useLoad(loadBlocks, []);
  const library = useLoad(() => api('/admin/media?type=video'), []);
  const [added, setAdded] = useState({});
  const { reload } = library;
  // Vừa tải lên / chọn một video hay ảnh: giữ để xem trước và cập nhật thư viện.
  const addMedia = useCallback(
    (m) => {
      setAdded((current) => ({ ...current, [m.id]: m }));
      if (m.type === 'video') reload();
    },
    [reload],
  );
  const media = { ...blocks.data?.media, ...added };

  return (
    <>
      <h1 className="h3 mb-3">Video</h1>
      <LoadState {...blocks}>
        {blocks.data?.blocks.map((block) => (
          <BlockEditor
            key={`${block.page}/${block.key}`}
            block={block}
            media={media}
            addMedia={addMedia}
            adminPage={block.page}
            title={TITLES[`${block.page}/${block.key}`] ?? `${SITE_PAGES[block.page].label} · ${block.label}`}
            defaultOpen
            onSaved={reload}
          />
        ))}
      </LoadState>

      <h2 className="h5 mt-4 mb-3">Video đã tải lên</h2>
      <LoadState {...library}>
        <ul className="adm-media-grid">
          {library.data?.media.map((item) => (
            <MediaCard key={item.id} item={item} onChanged={reload} />
          ))}
        </ul>
        {library.data?.media.length === 0 && (
          <p className="text-secondary">Chưa có video nào. Bấm "Chọn video" ở khối bên trên để tải lên.</p>
        )}
      </LoadState>
    </>
  );
}
