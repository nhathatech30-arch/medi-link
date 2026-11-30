// Chỉnh vị trí ghim và nhãn tên tỉnh: chọn tỉnh rồi bấm lên bản đồ.
import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import vietnamMapSvg from '@modules/partners/assets/vietnam-map.svg?raw';
import { decodeSvgIds, defaultPin, paintProvinces, pathCenter } from '@modules/partners/models/mapGeometry.js';
import { api } from '../api.js';
import { LoadState, useLoad } from '../ui.jsx';

const PREFIX = 'Tỉnh · ';
const WIDTH = 400;
const HEIGHT = 560;
const pct = (value, total) => `${(value / total) * 100}%`;
const slug = (text) =>
  text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[đĐ]/g, 'd')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
const round = (v, max) => Math.round(Math.min(max, Math.max(0, v)) * 10) / 10;

function Editor({ data, pins, onChange, error }) {
  const svg = useMemo(() => decodeSvgIds(vietnamMapSvg), []);
  const ref = useRef(null);
  const [centers, setCenters] = useState({});
  const [province, setProvince] = useState('');
  const [target, setTarget] = useState('pin');

  // Tỉnh có đối tác đang hiện → màu của đối tác đầu tiên.
  const colors = useMemo(() => {
    const legend = new Map(data.options.legend.map((l) => [l.id, l.color]));
    const map = new Map();
    for (const p of data.partners) {
      if (!p.hidden && !map.has(p.province)) map.set(p.province, legend.get(p.legendId) ?? '#9fc3d6');
    }
    return map;
  }, [data]);

  useLayoutEffect(() => {
    paintProvinces(ref.current, PREFIX, (name) => colors.get(name));
    const found = {};
    for (const path of ref.current.querySelectorAll('path[id]')) {
      if (path.id.startsWith(PREFIX)) found[path.id.slice(PREFIX.length)] = pathCenter(path.getAttribute('d'));
    }
    setCenters(found);
  }, [colors]);

  const names = [...colors.keys()];
  const current = names.includes(province) ? province : (names[0] ?? '');

  const positionOf = (name) => {
    const saved = pins.find((p) => p.province === name);
    if (saved) return { pin: [saved.pinX, saved.pinY], tag: [saved.tagX, saved.tagY], saved: true };
    return centers[name] ? { ...defaultPin(centers[name]), saved: false } : null;
  };

  const place = (event) => {
    if (!current) return;
    const box = event.currentTarget.getBoundingClientRect();
    const x = ((event.clientX - box.left) / box.width) * WIDTH;
    const y = ((event.clientY - box.top) / box.height) * HEIGHT;
    const position = positionOf(current);
    if (!position) return;
    let { pin, tag } = position;
    if (target === 'pin') {
      // Dời ghim thì nhãn đi theo.
      const next = [round(x - 9, WIDTH), round(y - 9, HEIGHT)];
      tag = [round(tag[0] + next[0] - pin[0], WIDTH), round(tag[1] + next[1] - pin[1], HEIGHT)];
      pin = next;
    } else tag = [round(x, WIDTH), round(y, HEIGHT)];
    const entry = { id: slug(current), province: current, pinX: pin[0], pinY: pin[1], tagX: tag[0], tagY: tag[1] };
    const exists = pins.some((p) => p.province === current);
    onChange(exists ? pins.map((p) => (p.province === current ? entry : p)) : [...pins, entry]);
  };

  return (
    <div className="mb-3">
      <div className="form-label fw-semibold">Vị trí ghim trên bản đồ</div>
      {names.length === 0 && <p className="text-secondary">Chưa có đối tác nào đang hiện.</p>}
      {names.length > 0 && (
        <div className="d-flex flex-wrap gap-2 mb-2 align-items-center">
          <select
            className="form-select w-auto"
            aria-label="Tỉnh cần chỉnh"
            value={current}
            onChange={(e) => setProvince(e.target.value)}
          >
            {names.map((name) => (
              <option key={name} value={name}>
                {name}
                {pins.some((p) => p.province === name) ? ' (đã chỉnh)' : ''}
              </option>
            ))}
          </select>
          <div className="btn-group" role="group" aria-label="Phần cần đặt">
            {[
              ['pin', 'Đặt ghim'],
              ['tag', 'Đặt nhãn tên'],
            ].map(([id, label]) => (
              <button
                key={id}
                type="button"
                className={`btn btn-sm ${target === id ? 'btn-primary' : 'btn-outline-primary'}`}
                aria-pressed={target === id}
                onClick={() => setTarget(id)}
              >
                {label}
              </button>
            ))}
          </div>
          <button
            type="button"
            className="btn btn-sm btn-outline-secondary"
            disabled={!pins.some((p) => p.province === current)}
            onClick={() => onChange(pins.filter((p) => p.province !== current))}
          >
            Đặt lại vào giữa tỉnh
          </button>
        </div>
      )}
      {/* eslint-disable-next-line jsx-a11y/click-events-have-key-events */}
      <div className="adm-map" onClick={place}>
        <div ref={ref} dangerouslySetInnerHTML={{ __html: svg }} />
        {names.map((name) => {
          const position = positionOf(name);
          if (!position) return null;
          const active = name === current ? ' is-active' : '';
          return (
            <div key={name}>
              <span
                className={`adm-map__pin${active}`}
                style={{
                  left: pct(position.pin[0], WIDTH),
                  top: pct(position.pin[1], HEIGHT),
                  borderColor: colors.get(name),
                }}
              />
              <span
                className={`adm-map__tag${active}`}
                style={{ left: pct(position.tag[0], WIDTH), top: pct(position.tag[1], HEIGHT) }}
              >
                {name}
              </span>
            </div>
          );
        })}
      </div>
      <div className="form-text">Chọn tỉnh rồi bấm lên bản đồ. Bấm "Lưu" để áp dụng.</div>
      {error && <div className="invalid-feedback d-block">{error}</div>}
    </div>
  );
}

export default function MapEditor(props) {
  const state = useLoad(() => api('/admin/partners'), []);
  return <LoadState {...state}>{state.data && <Editor data={state.data} {...props} />}</LoadState>;
}
