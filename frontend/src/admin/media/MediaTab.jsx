// Tab "Hình ảnh" của một trang: tải lên, sửa mô tả, thay tệp, xoá.
// Video nằm ở mục "Video" trên menu (dùng chung MediaCard).
import { useRef, useState } from 'react';
import { api } from '../api.js';
import { Alert, LoadState, useConfirm, useLoad } from '../ui.jsx';
import UploadForm from './UploadForm.jsx';
import { ACCEPT, checkFile, replaceImage } from './upload.js';

export function MediaCard({ item, onChanged }) {
  const [alt, setAlt] = useState(item.alt);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState(null);
  const input = useRef(null);
  const confirm = useConfirm();
  const used = item.usage.length > 0;
  const video = item.type === 'video';
  const noun = video ? 'video' : 'ảnh';

  const run = async (work, done) => {
    setBusy(true);
    setMessage(null);
    try {
      await work();
      if (done) setMessage({ kind: 'success', text: done });
      await onChanged();
    } catch (err) {
      setMessage({ kind: 'danger', text: err.message });
    } finally {
      setBusy(false);
    }
  };

  const replace = async (file) => {
    input.current.value = '';
    if (!file) return;
    const problem = checkFile(file);
    if (problem) return setMessage({ kind: 'danger', text: problem });
    const ok = await confirm({
      title: 'Thay ảnh',
      text: used
        ? `Ảnh mới sẽ hiện ở mọi nơi đang dùng ảnh này: ${item.usage.join(', ')}.`
        : 'Thay tệp của ảnh này bằng ảnh mới?',
      action: 'Thay ảnh',
    });
    if (ok) await run(() => replaceImage(item.id, file), 'Đã thay ảnh.');
    return undefined;
  };

  const remove = async () => {
    const ok = await confirm({
      title: `Xoá ${noun}`,
      text: `Xoá hẳn ${noun} này khỏi thư viện?`,
      action: 'Xoá',
      danger: true,
    });
    if (ok) await run(() => api(`/admin/media/${item.id}`, { method: 'DELETE' }));
  };

  return (
    <li className="adm-media card">
      {video ? (
        <div className="adm-media__thumb">
          <video src={item.url} controls muted preload="metadata" aria-label={item.alt || 'Video'} />
        </div>
      ) : (
        <a href={item.url} target="_blank" rel="noreferrer" className="adm-media__thumb">
          <img src={item.url} alt={item.alt} loading="lazy" />
        </a>
      )}
      <div className="card-body">
        <p className="small text-secondary mb-2">
          {video
            ? `${(item.sizeBytes / 1024 / 1024).toFixed(1)} MB · Video tải lên`
            : `${item.width ? `${item.width} × ${item.height} px` : 'Không rõ kích thước'} · ${
                item.kind === 'builtin' ? 'Ảnh có sẵn' : 'Ảnh tải lên'
              }`}
        </p>
        <p className="small mb-2">{used ? `Đang dùng: ${item.usage.join(', ')}` : 'Chưa dùng ở đâu'}</p>
        <form
          className="input-group input-group-sm mb-2"
          onSubmit={(e) => {
            e.preventDefault();
            run(() => api(`/admin/media/${item.id}`, { method: 'PATCH', body: { alt } }), 'Đã lưu mô tả.');
          }}
        >
          <input
            className="form-control"
            aria-label={video ? 'Tên video' : 'Mô tả ảnh'}
            placeholder={video ? 'Tên video' : 'Mô tả ảnh'}
            maxLength={300}
            value={alt}
            onChange={(e) => setAlt(e.target.value)}
          />
          <button type="submit" className="btn btn-outline-primary" disabled={busy || alt === item.alt}>
            Lưu
          </button>
        </form>
        <div className="d-flex gap-2">
          {!video && (
            <button
              type="button"
              className="btn btn-sm btn-outline-secondary"
              disabled={busy}
              onClick={() => input.current.click()}
            >
              Thay ảnh
            </button>
          )}
          <button
            type="button"
            className="btn btn-sm btn-outline-danger"
            disabled={busy || used}
            title={used ? 'Đang được dùng nên không xoá được' : undefined}
            onClick={remove}
          >
            Xoá
          </button>
          <input ref={input} type="file" accept={ACCEPT} hidden onChange={(e) => replace(e.target.files[0])} />
        </div>
        <Alert kind={message?.kind} className="small py-1 px-2 mt-2 mb-0">
          {message?.text}
        </Alert>
      </div>
    </li>
  );
}

export default function MediaTab({ page }) {
  const state = useLoad(() => api(`/admin/media?type=image&page=${page}`), [page]);
  return (
    <>
      <div className="card card-body mb-4">
        <UploadForm page={page} onUploaded={state.reload} />
      </div>
      <LoadState {...state}>
        <ul className="adm-media-grid">
          {state.data?.media.map((item) => (
            <MediaCard key={item.id} item={item} onChanged={state.reload} />
          ))}
        </ul>
        {state.data?.media.length === 0 && <p className="text-secondary">Trang này chưa có ảnh nào.</p>}
      </LoadState>
    </>
  );
}
