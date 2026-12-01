// Ô chọn video: xem trước + hộp thoại tải video từ máy hoặc chọn video đã tải.
import { useState } from 'react';
import { api } from '../api.js';
import { LoadState, Modal, useLoad } from '../ui.jsx';
import UploadForm from './UploadForm.jsx';

function Picker({ page, selected, onPick, onClose }) {
  const state = useLoad(() => api(`/admin/media?type=video&page=${page}`), [page]);

  return (
    <Modal title="Chọn video" onClose={onClose} wide>
      <UploadForm kind="video" page={page} onUploaded={onPick} />
      <hr />
      <p className="fw-semibold">Video đã tải lên</p>
      <LoadState {...state}>
        <ul className="adm-video-list">
          {state.data?.media.map((m) => (
            <li key={m.id}>
              <video src={m.url} controls muted preload="metadata" aria-label={m.alt || 'Video'} />
              <p className="small my-1">{m.alt || m.url.split('/').pop()}</p>
              <button
                type="button"
                className={`btn btn-sm ${m.id === selected ? 'btn-primary' : 'btn-outline-primary'}`}
                onClick={() => onPick(m)}
              >
                {m.id === selected ? 'Đang chọn' : 'Dùng video này'}
              </button>
            </li>
          ))}
        </ul>
        {state.data?.media.length === 0 && <p className="text-secondary">Chưa có video nào.</p>}
      </LoadState>
    </Modal>
  );
}

// `media`: thông tin video đang chọn (hoặc null); onChange(mã video | null, media).
export default function VideoField({ label, hint, error, page, value, media, onChange }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="mb-3">
      <div className="form-label fw-semibold">{label}</div>
      <div className="adm-image">
        <div className="adm-image__preview adm-image__preview--video">
          {media ? (
            <video key={media.url} src={media.url} controls preload="metadata" aria-label={media.alt || 'Video'} />
          ) : (
            <span>{value ? 'Video đã bị xoá' : 'Chưa có video'}</span>
          )}
        </div>
        <div>
          <div className="d-flex flex-wrap gap-2">
            <button type="button" className="btn btn-sm btn-outline-primary" onClick={() => setOpen(true)}>
              {value ? 'Đổi video' : 'Chọn video'}
            </button>
            {value && (
              <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => onChange(null, null)}>
                Bỏ video
              </button>
            )}
          </div>
          {hint && <div className="form-text">{hint}</div>}
          {error && <div className="invalid-feedback d-block">{error}</div>}
        </div>
      </div>
      {open && (
        <Picker
          page={page}
          selected={value}
          onClose={() => setOpen(false)}
          onPick={(m) => {
            onChange(m.id, m);
            setOpen(false);
          }}
        />
      )}
    </div>
  );
}
