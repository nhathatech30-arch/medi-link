// Một khối nội dung: sửa, lưu, xem lịch sử và khôi phục.
import { useState } from 'react';
import { api } from '../api.js';
import { Alert, LoadState, Modal, formatDate, useConfirm, useDirty, useLoad } from '../ui.jsx';
import Fields from './FieldEditor.jsx';
import MapEditor from './MapEditor.jsx';

// Tóm tắt dữ liệu của một phiên bản để nhận ra khi khôi phục.
function summarize(value, out = []) {
  if (out.length >= 4) return out;
  if (typeof value === 'string' && value.trim()) out.push(value);
  else if (value && typeof value === 'object') {
    Object.entries(value).forEach(([key, v]) => key !== 'id' && summarize(v, out));
  }
  return out;
}

function History({ label, path, onRestore, onClose }) {
  const state = useLoad(() => api(`${path}/revisions`), [path]);
  return (
    <Modal title={`Lịch sử: ${label}`} onClose={onClose} wide>
      <LoadState {...state}>
        {state.data?.revisions.length === 0 && <p className="text-secondary">Khối này chưa được sửa lần nào.</p>}
        <ul className="list-group">
          {state.data?.revisions.map((r) => (
            <li key={r.id} className="list-group-item d-flex gap-3 justify-content-between align-items-start">
              <div className="adm-revision">
                <strong>
                  Bản {r.version} · {formatDate(r.savedAt)} · {r.savedBy ?? 'Dữ liệu ban đầu'}
                </strong>
                <div className="small text-secondary">{summarize(r.data).join(' · ').slice(0, 220)}</div>
              </div>
              <button type="button" className="btn btn-sm btn-outline-primary flex-shrink-0" onClick={() => onRestore(r)}>
                Khôi phục
              </button>
            </li>
          ))}
        </ul>
      </LoadState>
    </Modal>
  );
}

// `title`: tên hiện thay cho tên khối; `defaultOpen`: mở sẵn; `onSaved`: gọi sau khi lưu / khôi phục.
export default function BlockEditor({ block, media, addMedia, adminPage, title, defaultOpen = false, onSaved }) {
  const [open, setOpen] = useState(defaultOpen);
  const [base, setBase] = useState(block);
  const [draft, setDraft] = useState(block.data);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState(null);
  const [busy, setBusy] = useState(false);
  const [history, setHistory] = useState(false);
  const confirm = useConfirm();
  const dirty = JSON.stringify(draft) !== JSON.stringify(base.data);
  const label = title ?? base.label;
  useDirty(dirty);

  const path = `/admin/pages/${base.page}/blocks/${base.key}`;
  const stale = message?.code === 'stale_version';

  const apply = (next) => {
    setBase(next);
    setDraft(next.data);
    setErrors({});
  };

  const run = async (work, done) => {
    setBusy(true);
    setMessage(null);
    try {
      const result = await work();
      Object.values(result.media ?? {}).forEach(addMedia);
      apply(result.block);
      onSaved?.();
      setMessage({ kind: 'success', text: done });
    } catch (err) {
      setErrors(err.fields ?? {});
      setMessage({ kind: 'danger', text: err.message, code: err.code });
    } finally {
      setBusy(false);
    }
  };

  const save = (e) => {
    e.preventDefault();
    run(
      () => api(path, { method: 'PUT', body: { data: draft, version: base.version } }),
      'Đã lưu. Website đã cập nhật.',
    );
  };

  // Lấy bản mới nhất khi bị báo người khác vừa sửa.
  const reload = () =>
    run(async () => {
      const page = await api(`/admin/pages/${adminPage}`);
      return { block: page.blocks.find((b) => b.page === base.page && b.key === base.key), media: page.media };
    }, 'Đã tải bản mới nhất.');

  const restore = async (revision) => {
    setHistory(false);
    const ok = await confirm({
      title: 'Khôi phục phiên bản',
      text: `Đưa khối "${label}" về bản ${revision.version} (${formatDate(revision.savedAt)})?${
        dirty ? ' Phần đang sửa dở sẽ mất.' : ''
      }`,
      action: 'Khôi phục',
    });
    if (ok) {
      await run(
        () => api(`${path}/revisions/${revision.id}/restore`, { method: 'POST', body: { version: base.version } }),
        'Đã khôi phục.',
      );
    }
  };

  if (!base.data) {
    return (
      <section className="card mb-3">
        <div className="card-body">
          <h2 className="h5">{label}</h2>
          <Alert kind="warning" className="mb-0">
            Khối này chưa có dữ liệu. Chạy <code>npm run seed</code> ở backend.
          </Alert>
        </div>
      </section>
    );
  }

  const context = { page: base.page, media, addMedia, showIds: base.key === 'topics' };
  // Khối bản đồ: vị trí ghim chỉnh trực tiếp trên bản đồ thay vì gõ số.
  const { pins, ...mapFields } = base.editor === 'map' ? base.fields : {};
  const fields = base.editor === 'map' ? mapFields : base.fields;

  return (
    <section className="card mb-3 adm-block">
      <button type="button" className="adm-block__head" aria-expanded={open} onClick={() => setOpen(!open)}>
        <span aria-hidden="true">{open ? '▾' : '▸'}</span>
        <span className="adm-block__title">{label}</span>
        {base.shared && <span className="badge text-bg-info">Dùng chung</span>}
        {dirty && <span className="badge text-bg-warning">Chưa lưu</span>}
        <span className="adm-block__meta">
          {base.updatedBy ? `${base.updatedBy} · ${formatDate(base.updatedAt)}` : ''}
        </span>
      </button>
      {/* Ẩn chứ không gỡ để giữ phần đang sửa khi thu gọn. */}
      <form className="card-body border-top" onSubmit={save} noValidate hidden={!open}>
        {base.note && <p className="text-secondary">{base.note}</p>}
        <Fields
          fields={fields}
          value={draft}
          onChange={(next) => {
            setDraft(next);
            if (message?.kind === 'success') setMessage(null);
          }}
          errors={errors}
          context={context}
        />
        {open && base.editor === 'map' && (
          <MapEditor pins={draft.pins} error={errors.pins} onChange={(next) => setDraft({ ...draft, pins: next })} />
        )}
        <div className="adm-actions">
          {message && (
            <Alert kind={message.kind} className="w-100 mb-0">
              {message.text}
              {stale && (
                <button type="button" className="btn btn-sm btn-outline-danger ms-2" onClick={reload}>
                  Tải bản mới nhất (bỏ phần đang sửa)
                </button>
              )}
            </Alert>
          )}
          <button type="submit" className="btn btn-primary" disabled={!dirty || busy}>
            {busy ? 'Đang lưu…' : 'Lưu'}
          </button>
          <button
            type="button"
            className="btn btn-outline-secondary"
            disabled={!dirty || busy}
            onClick={() => {
              apply(base);
              setMessage(null);
            }}
          >
            Bỏ thay đổi
          </button>
          <button type="button" className="btn btn-link ms-auto" onClick={() => setHistory(true)}>
            Lịch sử
          </button>
        </div>
      </form>
      {history && <History label={label} path={path} onRestore={restore} onClose={() => setHistory(false)} />}
    </section>
  );
}
