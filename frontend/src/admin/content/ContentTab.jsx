import { useCallback, useState } from 'react';
import { api } from '../api.js';
import { LoadState, useLoad } from '../ui.jsx';
import BlockEditor from './BlockEditor.jsx';

// `keys` (không bắt buộc): chỉ hiện các khối có tên trong danh sách.
export default function ContentTab({ page, keys }) {
  const [added, setAdded] = useState({});
  const state = useLoad(() => api(`/admin/pages/${page}`), [page]);
  // Ảnh vừa chọn / tải lên cũng cần hình xem trước.
  const addMedia = useCallback((m) => setAdded((current) => ({ ...current, [m.id]: m })), []);
  const media = { ...state.data?.media, ...added };

  return (
    <LoadState {...state}>
      {/* Khối có `section` được sửa ở mục riêng trên menu (ví dụ Video). */}
      {state.data?.blocks
        .filter((block) => !block.section && (!keys || keys.includes(block.key)))
        .map((block) => (
        <BlockEditor
          key={`${block.page}/${block.key}`}
          block={block}
          media={media}
          addMedia={addMedia}
          adminPage={page}
        />
      ))}
    </LoadState>
  );
}
