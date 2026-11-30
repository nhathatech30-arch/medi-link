// Tab "Yêu cầu": yêu cầu khách gửi từ form liên hệ + email nhận thông báo.
import { useEffect, useState } from 'react';
import { api } from '../api.js';
import { Alert, LoadState, formatDate, useConfirm, useLoad } from '../ui.jsx';

const EMAIL_STATUS = {
  sent: ['success', 'Đã gửi email báo'],
  failed: ['danger', 'Gửi email lỗi'],
  pending: ['warning', 'Chưa gửi email'],
  sending: ['warning', 'Đang gửi email'],
};

function NotifySettings() {
  const state = useLoad(() => api('/admin/contacts/settings'), []);
  const [text, setText] = useState('');
  const [message, setMessage] = useState(null);

  useEffect(() => {
    if (state.data) setText(state.data.emails.join('\n'));
  }, [state.data]);

  const save = async (e) => {
    e.preventDefault();
    setMessage(null);
    const emails = text.split(/[\s,;]+/).filter(Boolean);
    try {
      const result = await api('/admin/contacts/settings', { method: 'PUT', body: { emails } });
      setText(result.emails.join('\n'));
      setMessage({ kind: 'success', text: 'Đã lưu.' });
    } catch (err) {
      const bad = Object.keys(err.fields)
        .map((key) => emails[Number(key.split('.')[1])])
        .filter(Boolean);
      setMessage({ kind: 'danger', text: bad.length ? `Email chưa đúng: ${bad.join(', ')}` : err.message });
    }
  };

  return (
    <details className="card card-body mb-3">
      <summary className="fw-semibold">Email nhận thông báo</summary>
      <LoadState {...state}>
        <form onSubmit={save} className="mt-3">
          <label className="form-label" htmlFor="notify-emails">
            Mỗi dòng một email
          </label>
          <textarea
            id="notify-emails"
            className="form-control mb-1"
            rows={3}
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
          <div className="form-text mb-2">
            Để trống thì gửi về email công ty: {state.data?.fallbackEmail || '(chưa có)'}.
          </div>
          <Alert kind={message?.kind} className="py-2">
            {message?.text}
          </Alert>
          <button type="submit" className="btn btn-primary btn-sm">
            Lưu
          </button>
        </form>
      </LoadState>
    </details>
  );
}

function Request({ item, onChanged }) {
  const [note, setNote] = useState(item.note);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const confirm = useConfirm();
  const [kind, label] = EMAIL_STATUS[item.emailStatus];

  const run = async (work) => {
    setBusy(true);
    setError('');
    try {
      await work();
      await onChanged();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };
  const patch = (body) => run(() => api(`/admin/contacts/${item.id}`, { method: 'PATCH', body }));
  const remove = async () => {
    const ok = await confirm({
      title: 'Xoá yêu cầu',
      text: `Xoá hẳn yêu cầu của ${item.lastName} ${item.firstName}? Không khôi phục được.`,
      action: 'Xoá',
      danger: true,
    });
    if (ok) await run(() => api(`/admin/contacts/${item.id}`, { method: 'DELETE' }));
  };

  return (
    <li className={`card mb-3${item.status === 'new' ? ' adm-request--new' : ''}`}>
      <div className="card-body">
        <div className="d-flex flex-wrap gap-2 align-items-center mb-1">
          <strong>
            {item.lastName} {item.firstName}
          </strong>
          <span className={`badge text-bg-${item.status === 'new' ? 'primary' : 'secondary'}`}>
            {item.status === 'new' ? 'Mới' : 'Đã xử lý'}
          </span>
          <span className={`badge text-bg-${kind}`}>{label}</span>
          <span className="small text-secondary ms-auto">{formatDate(item.createdAt)}</span>
        </div>
        <div className="small mb-2">
          <a href={`mailto:${item.email}`}>{item.email}</a>
          {item.phone && (
            <>
              {' · '}
              <a href={`tel:${item.phone}`}>{item.phone}</a>
            </>
          )}
          {item.topicLabel && ` · ${item.topicLabel}`}
          {` · ${item.source === 'home' ? 'Form trang chủ' : 'Trang Liên hệ'}`}
        </div>
        <p className="adm-request__message">{item.message}</p>
        {item.emailError && item.emailStatus !== 'sent' && (
          <p className="small text-danger">Lỗi gửi email: {item.emailError}</p>
        )}
        <div className="input-group input-group-sm mb-2">
          <input
            className="form-control"
            aria-label="Ghi chú"
            placeholder="Ghi chú nội bộ"
            maxLength={2000}
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />
          <button
            type="button"
            className="btn btn-outline-primary"
            disabled={busy || note === item.note}
            onClick={() => patch({ note })}
          >
            Lưu ghi chú
          </button>
        </div>
        <div className="d-flex flex-wrap gap-2 align-items-center">
          <button
            type="button"
            className={`btn btn-sm ${item.status === 'new' ? 'btn-primary' : 'btn-outline-secondary'}`}
            disabled={busy}
            onClick={() => patch({ status: item.status === 'new' ? 'done' : 'new', note })}
          >
            {item.status === 'new' ? 'Đánh dấu đã xử lý' : 'Đánh dấu chưa xử lý'}
          </button>
          {item.emailStatus !== 'sent' && (
            <button
              type="button"
              className="btn btn-sm btn-outline-primary"
              disabled={busy}
              onClick={() => run(() => api(`/admin/contacts/${item.id}/resend`, { method: 'POST', body: {} }))}
            >
              Gửi lại email
            </button>
          )}
          <button type="button" className="btn btn-sm btn-outline-danger" disabled={busy} onClick={remove}>
            Xoá
          </button>
          {item.handledBy && (
            <span className="small text-secondary ms-auto">
              {item.handledBy} xử lý lúc {formatDate(item.handledAt)}
            </span>
          )}
        </div>
        <Alert className="py-1 mt-2 mb-0">{error}</Alert>
      </div>
    </li>
  );
}

export default function RequestsTab() {
  const [filter, setFilter] = useState({ status: '', emailStatus: '', q: '', page: 1 });
  const [search, setSearch] = useState('');
  const query = new URLSearchParams(Object.entries(filter).filter(([, v]) => v)).toString();
  const state = useLoad(() => api(`/admin/contacts?${query}`), [query]);
  const { data } = state;
  const pages = data ? Math.max(1, Math.ceil(data.total / data.pageSize)) : 1;
  const change = (changes) => setFilter((f) => ({ ...f, page: 1, ...changes }));

  // Xoá hết yêu cầu của trang cuối thì lùi một trang.
  useEffect(() => {
    if (data && filter.page > pages) setFilter((f) => ({ ...f, page: pages }));
  }, [data, filter.page, pages]);

  return (
    <>
      <NotifySettings />
      <form
        className="row g-2 mb-3"
        onSubmit={(e) => {
          e.preventDefault();
          if (search.trim() === filter.q) state.reload();
          else change({ q: search.trim() });
        }}
      >
        <div className="col-6 col-md-3">
          <select
            className="form-select"
            aria-label="Trạng thái xử lý"
            value={filter.status}
            onChange={(e) => change({ status: e.target.value })}
          >
            <option value="">Mọi trạng thái</option>
            <option value="new">Mới</option>
            <option value="done">Đã xử lý</option>
          </select>
        </div>
        <div className="col-6 col-md-3">
          <select
            className="form-select"
            aria-label="Trạng thái email"
            value={filter.emailStatus}
            onChange={(e) => change({ emailStatus: e.target.value })}
          >
            <option value="">Mọi email</option>
            <option value="unsent">Chưa gửi được</option>
            <option value="sent">Đã gửi</option>
          </select>
        </div>
        <div className="col-md-6">
          <div className="input-group">
            <input
              type="search"
              className="form-control"
              aria-label="Tìm yêu cầu"
              placeholder="Tìm theo tên, email, điện thoại, nội dung"
              maxLength={100}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <button type="submit" className="btn btn-outline-primary">
              Tìm
            </button>
          </div>
        </div>
      </form>
      <LoadState {...state}>
        {data && (
          <>
            <p className="text-secondary">
              {data.total} yêu cầu · {data.counts.new} chưa xử lý
              {data.counts.unsent > 0 && <span className="text-danger"> · {data.counts.unsent} chưa gửi được email</span>}
            </p>
            <ul className="list-unstyled">
              {data.requests.map((item) => (
                <Request key={item.id} item={item} onChanged={state.reload} />
              ))}
            </ul>
            {pages > 1 && (
              <div className="d-flex gap-2 align-items-center justify-content-center">
                <button
                  type="button"
                  className="btn btn-sm btn-outline-secondary"
                  disabled={filter.page <= 1}
                  onClick={() => setFilter((f) => ({ ...f, page: f.page - 1 }))}
                >
                  ← Trước
                </button>
                <span>
                  Trang {filter.page}/{pages}
                </span>
                <button
                  type="button"
                  className="btn btn-sm btn-outline-secondary"
                  disabled={filter.page >= pages}
                  onClick={() => setFilter((f) => ({ ...f, page: f.page + 1 }))}
                >
                  Sau →
                </button>
              </div>
            )}
          </>
        )}
      </LoadState>
    </>
  );
}
