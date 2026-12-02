// Tab "Đối tác": thêm, sửa, ẩn, sắp xếp. Danh sách cạnh bản đồ, bản đồ và lưới thẻ cùng đọc từ đây.
import { useState } from 'react';
import { partnerTypes, regions } from '@modules/partners/models/partners.model.js';
import { api } from '../api.js';
import ImageField from '../media/ImageField.jsx';
import { Alert, Check, LoadState, Modal, MoveButtons, Select, TextInput, moveItem, useLoad, LINE_BREAK_HINT } from '../ui.jsx';

const toOptions = (map, label = (v) => v) => Object.entries(map).map(([value, v]) => ({ value, label: label(v) }));
const REGION_OPTIONS = toOptions(regions);
const TYPE_OPTIONS = toOptions(partnerTypes, (t) => t.label);

const FIELDS = [
  'name',
  'region',
  'province',
  'type',
  'category',
  'legendId',
  'cardLabel',
  'summary',
  'description',
  'detailUrl',
  'logoId',
  'logoRoundId',
  'logoText',
  'comingSoon',
  'hidden',
  'version',
];
const toBody = (p, changes) => ({ ...Object.fromEntries(FIELDS.map((k) => [k, p[k]])), ...changes });

const blank = {
  name: '',
  region: '',
  province: '',
  type: 'spoke',
  category: '',
  legendId: '',
  cardLabel: '',
  summary: '',
  description: '',
  detailUrl: '',
  logoId: null,
  logoRoundId: null,
  logoText: '',
  comingSoon: false,
  hidden: false,
};

function PartnerForm({ partner, options, onClose, onSaved }) {
  const [form, setForm] = useState(() => (partner ? toBody(partner) : blank));
  const [logos, setLogos] = useState({ logoId: partner?.logo, logoRoundId: partner?.logoRound });
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (key) => (value) => setForm((f) => ({ ...f, [key]: value }));
  const text = (key, label, extra) => (
    <TextInput label={label} value={form[key]} onChange={set(key)} error={errors[key]} {...extra} />
  );
  const logo = (key, label, hint) => (
    <ImageField
      label={label}
      hint={hint}
      error={errors[key]}
      page="partners"
      value={form[key]}
      media={logos[key] ?? null}
      onChange={(id, media) => {
        set(key)(id);
        setLogos((l) => ({ ...l, [key]: media }));
      }}
    />
  );

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await api(partner ? `/admin/partners/${partner.id}` : '/admin/partners', {
        method: partner ? 'PUT' : 'POST',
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
    <Modal title={partner ? 'Sửa đối tác' : 'Thêm đối tác'} onClose={onClose} wide>
      <Alert>{error}</Alert>
      <form onSubmit={submit} noValidate>
        {text('name', 'Tên đối tác', { required: true, maxLength: 200 })}
        <div className="row">
          <div className="col-md-6">
            <Select
              label="Tỉnh, thành"
              required
              placeholder="— Chọn tỉnh —"
              options={options.provinces.map((p) => ({ value: p, label: p }))}
              value={form.province}
              onChange={set('province')}
              error={errors.province}
            />
          </div>
          <div className="col-md-6">
            <Select
              label="Miền"
              required
              placeholder="— Chọn miền —"
              options={REGION_OPTIONS}
              value={form.region}
              onChange={set('region')}
              error={errors.region}
            />
          </div>
          <div className="col-md-4">
            <Select
              label="Loại (nhãn trên danh sách)"
              required
              options={TYPE_OPTIONS}
              value={form.type}
              onChange={set('type')}
              error={errors.type}
              hint='"Tiềm năng" xếp sau ghi chú đối tác tiềm năng.'
            />
          </div>
          <div className="col-md-4">
            <Select
              label="Nhóm lọc"
              required
              placeholder="— Chọn nhóm —"
              options={options.categories.map((c) => ({ value: c.id, label: c.label }))}
              value={form.category}
              onChange={set('category')}
              error={errors.category}
            />
          </div>
          <div className="col-md-4">
            <Select
              label="Chú giải (màu bản đồ)"
              required
              placeholder="— Chọn chú giải —"
              options={options.legend.map((l) => ({ value: l.id, label: l.label }))}
              value={form.legendId}
              onChange={set('legendId')}
              error={errors.legendId}
            />
          </div>
        </div>
        {text('cardLabel', 'Dòng nhãn trên thẻ', { placeholder: 'BỆNH VIỆN · MIỀN TRUNG', maxLength: 100 })}
        {text('summary', 'Mô tả ngắn (danh sách cạnh bản đồ)', { maxLength: 200 })}
        {text('description', 'Mô tả (lưới thẻ)', { multiline: true, maxLength: 500, hint: LINE_BREAK_HINT })}
        {text('detailUrl', 'Link "Xem chi tiết"', { placeholder: 'https://… hoặc #' })}
        <div className="row">
          <div className="col-md-6">{logo('logoId', 'Logo trên thẻ', 'Logo ngang khoảng 480 × 270 (16 : 9), nền trắng. Logo luôn hiện trọn, không bị kéo giãn.')}</div>
          <div className="col-md-6">{logo('logoRoundId', 'Logo tròn (cạnh bản đồ)', 'Ảnh vuông 1 : 1, nên 144 × 144 trở lên, logo nằm giữa. Ảnh không vuông sẽ bị cắt cho vừa vòng tròn (không bị kéo giãn).')}</div>
        </div>
        {text('logoText', 'Chữ trong ô khi chưa có logo', { placeholder: '[Logo]', maxLength: 60 })}
        <Check
          label='Chưa công bố (hiện chữ "Coming soon" thay cho link)'
          checked={form.comingSoon}
          onChange={set('comingSoon')}
        />
        <Check label="Ẩn đối tác này khỏi website" checked={form.hidden} onChange={set('hidden')} />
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

export default function PartnersTab() {
  const state = useLoad(() => api('/admin/partners'), []);
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const partners = state.data?.partners ?? [];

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

  const reorder = (from, to) =>
    run(() =>
      api('/admin/partners/order', { method: 'PUT', body: { ids: moveItem(partners, from, to).map((p) => p.id) } }),
    );
  const toggle = (p) =>
    run(() => api(`/admin/partners/${p.id}`, { method: 'PUT', body: toBody(p, { hidden: !p.hidden }) }));

  return (
    <LoadState {...state}>
      <Alert>{error}</Alert>
      <div className="d-flex justify-content-between align-items-center mb-3 gap-2">
        <h2 className="h5 m-0">Đối tác ({partners.length})</h2>
        <button type="button" className="btn btn-primary" onClick={() => setEditing('new')}>
          + Thêm đối tác
        </button>
      </div>
      <ul className="list-group">
        {partners.map((p, i) => (
          <li key={p.id} className="list-group-item adm-row">
            <div className="adm-row__thumb">{p.logo ? <img src={p.logo.url} alt="" /> : <span>Chưa có logo</span>}</div>
            <div className="adm-row__main">
              <strong>{p.name}</strong>
              <div className="small text-secondary">
                {p.province} · {partnerTypes[p.type].label}
              </div>
              {p.hidden && <span className="badge text-bg-secondary">Đang ẩn</span>}
            </div>
            <div className="adm-row__actions">
              <MoveButtons index={i} count={partners.length} onMove={reorder} disabled={busy} />
              <button type="button" className="btn btn-sm btn-outline-primary" onClick={() => setEditing(p)}>
                Sửa
              </button>
              <button type="button" className="btn btn-sm btn-outline-secondary" disabled={busy} onClick={() => toggle(p)}>
                {p.hidden ? 'Hiện' : 'Ẩn'}
              </button>
            </div>
          </li>
        ))}
      </ul>
      {editing && state.data && (
        <PartnerForm
          partner={editing === 'new' ? null : editing}
          options={state.data.options}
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
