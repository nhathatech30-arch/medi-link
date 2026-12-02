// Tab "Sự kiện" của Trang chủ / Về MEDI-LINK. Mỗi trang chọn sự kiện hiển thị và thứ tự riêng.
import { useState } from 'react';
import { api } from '../api.js';
import ImageField from '../media/ImageField.jsx';
import { Alert, Check, LoadState, Modal, MoveButtons, TextInput, moveItem, useConfirm, useLoad, LINE_BREAK_HINT } from '../ui.jsx';

const PAGE_NAMES = { home: 'Trang chủ', about: 'Về MEDI-LINK' };

const toBody = (e, changes) => ({
  meta: e.meta,
  title: e.title,
  excerpt: e.excerpt,
  href: e.href,
  imageId: e.imageId,
  hidden: e.hidden,
  placements: Object.keys(e.placements),
  version: e.version,
  ...changes,
});

function EventForm({ event, page, onClose, onSaved }) {
  const [form, setForm] = useState(() =>
    event
      ? toBody(event)
      : { meta: '', title: '', excerpt: '', href: '', imageId: null, hidden: false, placements: [page] },
  );
  const [image, setImage] = useState(event?.image ?? null);
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (key) => (value) => setForm((f) => ({ ...f, [key]: value }));

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await api(event ? `/admin/events/${event.id}` : '/admin/events', {
        method: event ? 'PUT' : 'POST',
        body: form,
      });
      onSaved();
    } catch (err) {
      setError(err.message);
      setErrors(err.fields);
      setBusy(false);
    }
  };

  return (
    <Modal title={event ? 'Sửa sự kiện' : 'Thêm sự kiện'} onClose={onClose}>
      <Alert>{error}</Alert>
      <form onSubmit={submit} noValidate>
        <TextInput
          label="Năm · Lĩnh vực"
          value={form.meta}
          onChange={set('meta')}
          error={errors.meta}
          placeholder="2026 · Ung thư phổi"
          maxLength={100}
        />
        <TextInput label="Tiêu đề" required value={form.title} onChange={set('title')} error={errors.title} maxLength={200} />
        <TextInput
          label="Mô tả ngắn"
          multiline
          hint={LINE_BREAK_HINT}
          value={form.excerpt}
          onChange={set('excerpt')}
          error={errors.excerpt}
          maxLength={500}
        />
        <ImageField
          label="Ảnh"
          hint="Kích thước gợi ý: 200 × 180 (nên tải ảnh 400 × 360 cho nét)."
          error={errors.imageId}
          page={page}
          value={form.imageId}
          media={image}
          onChange={(id, media) => {
            set('imageId')(id);
            setImage(media);
          }}
        />
        <TextInput
          label='Link "Đọc tiếp"'
          value={form.href}
          onChange={set('href')}
          error={errors.href}
          hint='Để trống thì không hiện "Đọc tiếp".'
          placeholder="https://…"
        />
        <fieldset className="mb-3">
          <legend className="form-label fw-semibold fs-6">Hiện ở trang</legend>
          {Object.entries(PAGE_NAMES).map(([id, name]) => (
            <Check
              key={id}
              label={name}
              checked={form.placements.includes(id)}
              onChange={(on) =>
                set('placements')(on ? [...form.placements, id] : form.placements.filter((p) => p !== id))
              }
            />
          ))}
        </fieldset>
        <Check label="Tạm ẩn sự kiện này" checked={form.hidden} onChange={set('hidden')} />
        <div className="d-flex justify-content-end gap-2 mt-3">
          <button type="button" className="btn btn-outline-secondary" onClick={onClose}>
            Huỷ
          </button>
          <button type="submit" className="btn btn-primary" disabled={busy}>
            {busy ? 'Đang lưu…' : 'Lưu'}
          </button>
        </div>
      </form>
    </Modal>
  );
}

export default function EventsTab({ page }) {
  const state = useLoad(() => api('/admin/events'), [page]);
  const [editing, setEditing] = useState(null); // null | 'new' | sự kiện
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const confirm = useConfirm();

  const events = state.data?.events ?? [];
  const here = events.filter((e) => e.placements[page]).sort((a, b) => a.placements[page] - b.placements[page] || a.id - b.id);
  const elsewhere = events.filter((e) => !e.placements[page]);

  const run = async (work) => {
    setBusy(true);
    setError('');
    try {
      await work();
    } catch (err) {
      setError(err.message);
    }
    await state.reload();
    setBusy(false);
  };

  const update = (e, changes) => run(() => api(`/admin/events/${e.id}`, { method: 'PUT', body: toBody(e, changes) }));
  const reorder = (from, to) =>
    run(() =>
      api('/admin/events/order', { method: 'PUT', body: { page, ids: moveItem(here, from, to).map((e) => e.id) } }),
    );
  const remove = async (e) => {
    const ok = await confirm({
      title: 'Xoá sự kiện',
      text: `Xoá hẳn "${e.title}" khỏi mọi trang?`,
      action: 'Xoá',
      danger: true,
    });
    if (ok) await run(() => api(`/admin/events/${e.id}`, { method: 'DELETE' }));
  };

  const row = (e, index) => (
    <li key={e.id} className="list-group-item adm-row">
      <div className="adm-row__thumb">{e.image ? <img src={e.image.url} alt="" /> : <span>Chưa có ảnh</span>}</div>
      <div className="adm-row__main">
        <div className="small text-secondary">{e.meta}</div>
        <strong>{e.title}</strong>
        <div className="d-flex gap-2 flex-wrap">
          {e.hidden && <span className="badge text-bg-secondary">Đang ẩn</span>}
          {!e.href || e.href === '#' ? <span className="badge text-bg-light border">Chưa có link</span> : null}
        </div>
      </div>
      <div className="adm-row__actions">
        {index !== null && <MoveButtons index={index} count={here.length} onMove={reorder} disabled={busy} />}
        <button type="button" className="btn btn-sm btn-outline-primary" onClick={() => setEditing(e)}>
          Sửa
        </button>
        {index === null ? (
          <button
            type="button"
            className="btn btn-sm btn-outline-secondary"
            disabled={busy}
            onClick={() => update(e, { placements: [...Object.keys(e.placements), page] })}
          >
            Thêm vào trang này
          </button>
        ) : (
          <button
            type="button"
            className="btn btn-sm btn-outline-secondary"
            disabled={busy}
            onClick={() => update(e, { hidden: !e.hidden })}
            title="Ẩn / hiện ở mọi trang"
          >
            {e.hidden ? 'Hiện' : 'Ẩn'}
          </button>
        )}
        <button type="button" className="btn btn-sm btn-outline-danger" disabled={busy} onClick={() => remove(e)}>
          Xoá
        </button>
      </div>
    </li>
  );

  return (
    <LoadState {...state}>
      <Alert>{error}</Alert>
      <div className="d-flex justify-content-between align-items-center mb-3 gap-2">
        <h2 className="h5 m-0">Sự kiện hiện ở {PAGE_NAMES[page]}</h2>
        <button type="button" className="btn btn-primary" onClick={() => setEditing('new')}>
          + Thêm sự kiện
        </button>
      </div>
      <ul className="list-group mb-4">{here.map((e, i) => row(e, i))}</ul>
      {here.length === 0 && <p className="text-secondary">Chưa có sự kiện nào, khu sự kiện đang được ẩn trên trang này.</p>}
      {elsewhere.length > 0 && (
        <>
          <h2 className="h6 text-secondary">Chưa hiện ở trang này</h2>
          <ul className="list-group">{elsewhere.map((e) => row(e, null))}</ul>
        </>
      )}
      {editing && (
        <EventForm
          event={editing === 'new' ? null : editing}
          page={page}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            state.reload();
          }}
        />
      )}
    </LoadState>
  );
}
