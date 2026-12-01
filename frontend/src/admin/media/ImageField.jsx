// Ô chọn ảnh: xem trước + hộp thoại chọn trong thư viện hoặc tải ảnh mới.
import { useState } from 'react';
import { api } from '../api.js';
import { LoadState, Modal, useLoad } from '../ui.jsx';
import UploadForm from './UploadForm.jsx';

function Picker({ page, hint, selected, onPick, onClose }) {
  const [all, setAll] = useState(false);
  const state = useLoad(() => api(`/admin/media?type=image${all ? '' : `&page=${page}`}`), [page, all]);

  return (
    <Modal title="Chọn ảnh" onClose={onClose} wide>
      <UploadForm page={page} hint={hint} onUploaded={onPick} />
      <hr />
      <div className="form-check form-switch mb-3">
        <label className="form-check-label">
          <input type="checkbox" className="form-check-input" checked={all} onChange={(e) => setAll(e.target.checked)} />
          Hiện cả ảnh của các trang khác
        </label>
      </div>
      <LoadState {...state}>
        <ul className="adm-picker">
          {state.data?.media.map((m) => (
            <li key={m.id}>
              <button
                type="button"
                className={`adm-picker__item${m.id === selected ? ' is-selected' : ''}`}
                aria-pressed={m.id === selected}
                onClick={() => onPick(m)}
              >
                <img src={m.url} alt="" loading="lazy" />
                <span>{m.alt || m.url.split('/').pop()}</span>
                <small>{m.width ? `${m.width} × ${m.height}` : ''}</small>
              </button>
            </li>
          ))}
        </ul>
        {state.data?.media.length === 0 && <p className="text-secondary">Trang này chưa có ảnh nào.</p>}
      </LoadState>
    </Modal>
  );
}

// `media`: thông tin ảnh đang chọn (hoặc null); onChange(mã ảnh | null, media).
export default function ImageField({ label, hint, error, required, page, value, media, onChange }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="mb-3">
      <div className="form-label fw-semibold">
        {label}
        {required && <span className="text-danger"> *</span>}
      </div>
      <div className="adm-image">
        <div className="adm-image__preview">
          {media ? <img src={media.url} alt={media.alt} /> : <span>{value ? 'Ảnh đã bị xoá' : 'Chưa có ảnh'}</span>}
        </div>
        <div>
          <div className="d-flex flex-wrap gap-2">
            <button type="button" className="btn btn-sm btn-outline-primary" onClick={() => setOpen(true)}>
              {value ? 'Đổi ảnh' : 'Chọn ảnh'}
            </button>
            {value && !required && (
              <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => onChange(null, null)}>
                Bỏ ảnh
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
          hint={hint}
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
