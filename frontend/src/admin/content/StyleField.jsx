// Cỡ chữ và màu chữ của một ô chữ: nút thu gọn, bấm mở bảng chọn (khỏi làm form dài thêm).
import { useId, useState } from 'react';

export const SIZES = [
  { value: '', label: 'Mặc định', scale: 1 },
  { value: 'sm', label: 'Nhỏ (85%)', scale: 0.85 },
  { value: 'lg', label: 'Lớn (120%)', scale: 1.2 },
  { value: 'xl', label: 'Rất lớn (150%)', scale: 1.5 },
];

// Màu của MEDI-LINK (core/styles/_tokens.scss), cộng thêm trắng.
export const PALETTE = [
  { value: '#164e70', name: 'Xanh thương hiệu' },
  { value: '#0e3249', name: 'Xanh đậm' },
  { value: '#0b1b28', name: 'Đen xanh' },
  { value: '#263746', name: 'Xám đậm' },
  { value: '#6b7f8e', name: 'Xám nhạt' },
  { value: '#c2a05a', name: 'Vàng' },
  { value: '#eac26f', name: 'Vàng sáng' },
  { value: '#5c947c', name: 'Xanh lá' },
  { value: '#e5eff4', name: 'Xanh rất nhạt' },
  { value: '#ffffff', name: 'Trắng' },
];

const HEX = /^#[0-9a-f]{6}$/i;

// Màu sáng thì xem trước trên nền tối cho nhìn thấy được.
function isLight(hex) {
  if (!HEX.test(hex)) return false;
  const [r, g, b] = [1, 3, 5].map((i) => Number.parseInt(hex.slice(i, i + 2), 16));
  return 0.299 * r + 0.587 * g + 0.114 * b > 170;
}

export default function StyleField({ def, value, onChange }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const size = value?.size ?? '';
  const color = value?.color ?? '';
  const set = (patch) => onChange({ size, color, ...patch });
  const sizeInfo = SIZES.find((s) => s.value === size) ?? SIZES[0];
  const customized = size !== '' || color !== '';
  const colorName = PALETTE.find((c) => c.value === color)?.name ?? color;

  return (
    <div className="adm-style mb-3">
      <div className="d-flex flex-wrap align-items-center gap-2">
        <button
          type="button"
          className={`btn btn-sm ${customized ? 'btn-outline-primary' : 'btn-outline-secondary'}`}
          aria-expanded={open}
          aria-controls={id}
          aria-label={def.label}
          onClick={() => setOpen(!open)}
        >
          Cỡ chữ và màu {open ? '▴' : '▾'}
        </button>
        {customized && !open && (
          <span className="small text-secondary">
            {size && <>Cỡ: {sizeInfo.label}</>}
            {size && color && ' · '}
            {color && (
              <>
                Màu: <span className="adm-style__dot" style={{ background: color }} aria-hidden="true" /> {colorName}
              </>
            )}
          </span>
        )}
      </div>

      {open && (
        <div id={id} className="adm-style__panel card card-body mt-2">
          <div className="row g-3">
            <div className="col-sm-4">
              <label className="form-label fw-semibold" htmlFor={`${id}-size`}>
                Cỡ chữ
              </label>
              <select
                id={`${id}-size`}
                className="form-select"
                value={size}
                onChange={(e) => set({ size: e.target.value })}
              >
                {SIZES.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="col-sm-8">
              <div className="form-label fw-semibold" id={`${id}-color`}>
                Màu chữ
              </div>
              <div className="d-flex flex-wrap align-items-center gap-2" role="group" aria-labelledby={`${id}-color`}>
                <button
                  type="button"
                  className={`btn btn-sm ${color === '' ? 'btn-primary' : 'btn-outline-secondary'}`}
                  aria-pressed={color === ''}
                  onClick={() => set({ color: '' })}
                >
                  Mặc định
                </button>
                {PALETTE.map((c) => (
                  <button
                    key={c.value}
                    type="button"
                    className={`adm-style__swatch${color === c.value ? ' is-selected' : ''}`}
                    style={{ background: c.value }}
                    title={c.name}
                    aria-label={c.name}
                    aria-pressed={color === c.value}
                    onClick={() => set({ color: c.value })}
                  />
                ))}
                <input
                  type="color"
                  className="form-control form-control-color"
                  aria-label="Chọn màu khác"
                  title="Chọn màu khác"
                  value={HEX.test(color) ? color : '#164e70'}
                  onChange={(e) => set({ color: e.target.value })}
                />
                <input
                  className={`form-control adm-style__hex${color && !HEX.test(color) ? ' is-invalid' : ''}`}
                  aria-label="Mã màu"
                  placeholder="#rrggbb"
                  maxLength={7}
                  value={color}
                  onChange={(e) => set({ color: e.target.value.trim() })}
                />
              </div>
            </div>
          </div>

          <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mt-3">
            <span
              className={`adm-style__preview${isLight(color) ? ' is-dark' : ''}`}
              style={{ fontSize: `${sizeInfo.scale}rem`, color: HEX.test(color) ? color : undefined }}
            >
              Chữ mẫu
            </span>
            {customized && (
              <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => onChange({ size: '', color: '' })}>
                Đặt lại về mặc định
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
