// Figma: "Khung bản đồ khu vực" (281:2729) – bản đồ 34 tỉnh export từ Figma. Màu tỉnh, ghim, nhãn và chú giải
// theo danh sách đối tác (usePartnerMap).
// Tương tác (không đổi bố cục / màu Figma):
// - rê chuột / focus bàn phím vào tỉnh có đối tác: tỉnh sáng lên + tooltip (tên tỉnh, đối tác ở đó);
// - bấm (hoặc Enter): báo `onSelect` để danh sách bên phải cuộn tới và tô sáng đối tác của tỉnh;
// - chạm (điện thoại / tablet): thông tin hiện trong khung ngay dưới bản đồ (không che nhãn tỉnh),
//   chạm ra ngoài hoặc nút × để đóng. Nhãn tên tỉnh cũng là vùng chạm cho tỉnh đó (tỉnh nhỏ khó chạm trúng).
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { usePartnerMap } from '../controllers/usePartners.js';
import { decodeSvgIds, defaultPin, paintProvinces, pathCenter } from '../models/mapGeometry.js';

const pct = (value, total) => `${(value / total) * 100}%`;
const clamp = (v, min, max) => Math.min(max, Math.max(min, v));

export default function PartnerMap({ selection, onSelect, onClear }) {
  const { map, legend, pins, provinces } = usePartnerMap();
  const { width: W, height: H } = map.image;
  const at = ([x, y]) => ({ left: pct(x, W), top: pct(y, H) });
  const svgMarkup = useMemo(() => decodeSvgIds(map.image.svg), [map.image.svg]);

  const svgRef = useRef(null);
  const pointerType = useRef('mouse');
  const [hovered, setHovered] = useState(null);
  const [focused, setFocused] = useState(null);
  const [tipBox, setTipBox] = useState(null);

  const selected = selection?.name ?? null;
  // Tooltip nổi: chuột / bàn phím. Khung dưới bản đồ: chọn bằng chạm.
  const tipName = hovered ?? focused;
  const tip = tipName ? provinces.get(tipName) : null;
  const docked = selection?.via === 'touch' ? provinces.get(selected) : null;

  // Vị trí giữa tỉnh cho các ghim chưa chỉnh tay.
  const [centers, setCenters] = useState({});

  // Tô màu tỉnh; gắn data-province / tabindex / nhãn cho các <path> tỉnh có đối tác.
  useLayoutEffect(() => {
    const root = svgRef.current;
    const prefix = map.image.provinceIdPrefix;
    paintProvinces(root, prefix, (name) => provinces.get(name)?.color);
    const found = {};
    for (const path of root.querySelectorAll('path[id]')) {
      const { id } = path;
      if (!id.startsWith(prefix)) continue;
      for (const attr of ['data-province', 'tabindex', 'role', 'aria-label']) path.removeAttribute(attr);
      const prov = provinces.get(id.slice(prefix.length));
      if (!prov) continue;
      const center = pathCenter(path.getAttribute('d'));
      if (center) found[prov.name] = center;
      path.dataset.province = prov.name;
      path.setAttribute('tabindex', '0');
      path.setAttribute('role', 'button');
      path.setAttribute('aria-label', `${prov.name}: ${prov.lines.join(', ')}`);
    }
    setCenters(found);
  }, [map.image.provinceIdPrefix, provinces]);

  const findPath = (name) =>
    name ? [...svgRef.current.querySelectorAll('[data-province]')].find((p) => p.dataset.province === name) : null;

  // Tô sáng tỉnh đang rê / chọn.
  useEffect(() => {
    const lit = new Set([hovered, focused, selected].filter(Boolean));
    for (const path of svgRef.current.querySelectorAll('[data-province]')) {
      path.classList.toggle('is-active', lit.has(path.dataset.province));
    }
  }, [hovered, focused, selected]);

  // Vị trí tooltip: giữa mép trên của tỉnh (toạ độ SVG → % khung bản đồ).
  useLayoutEffect(() => {
    const path = findPath(tipName);
    if (!path) {
      setTipBox(null);
      return;
    }
    const b = path.getBBox();
    setTipBox({ left: `${clamp(((b.x + b.width / 2) / W) * 100, 30, 70)}%`, top: pct(b.y, H) });
  }, [tipName, W, H]);

  // Đang chọn: chạm / bấm ra ngoài các tỉnh thì bỏ chọn; Esc cũng vậy.
  useEffect(() => {
    if (!selection) return undefined;
    const onDown = (e) => {
      if (!e.target.closest?.('[data-province], .ml-partner-map__panel')) onClear();
    };
    const onKey = (e) => e.key === 'Escape' && onClear();
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [selection, onClear]);

  const provinceOf = (e) => e.target.closest?.('[data-province]')?.dataset.province ?? null;

  const handleClick = (e) => {
    const name = provinceOf(e);
    if (!name) return;
    const via = pointerType.current === 'touch' || pointerType.current === 'pen' ? 'touch' : 'mouse';
    if (via === 'touch' && selected === name) onClear();
    else onSelect(name, via);
  };

  const handleKeyDown = (e) => {
    const name = provinceOf(e);
    if (name && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      onSelect(name, 'keyboard');
    }
  };

  return (
    <div id="ban-do" className="ml-partner-map">
      <header className="ml-partner-map__head">
        <p className="ml-partner-map__eyebrow">{map.eyebrow}</p>
        <h2 className="ml-partner-map__title">{map.title}</h2>
      </header>

      <div
        className="ml-partner-map__canvas"
        data-no-style="" // tên tỉnh, ghim và chú thích trên bản đồ không phải ô chữ nhập ở trang quản trị
        onPointerDown={(e) => (pointerType.current = e.pointerType)}
        onPointerOver={(e) => e.pointerType === 'mouse' && setHovered(provinceOf(e))}
        onPointerLeave={() => setHovered(null)}
        onFocus={(e) => e.target.matches(':focus-visible') && setFocused(provinceOf(e))}
        onBlur={() => setFocused(null)}
        onClick={handleClick}
        onKeyDown={handleKeyDown}
      >
        <div
          ref={svgRef}
          className="ml-partner-map__svg"
          role="group"
          aria-label={map.image.alt}
          dangerouslySetInnerHTML={{ __html: svgMarkup }}
        />
        {pins.map((saved) => {
          const p = saved.pin ? saved : centers[saved.label] && { ...saved, ...defaultPin(centers[saved.label]) };
          if (!p) return null;
          // Nhãn của tỉnh có đối tác bấm / chạm được (trùng chức năng với <path> nên bỏ khỏi tab và trình đọc màn hình).
          const tappable = provinces.has(p.label);
          return (
            <div key={p.label} className="ml-partner-map__marker" aria-hidden="true">
              <svg
                className="ml-partner-map__pin"
                viewBox="0 0 18 18"
                width="18"
                height="18"
                style={{ ...at(p.pin), width: pct(18, W) }}
              >
                <circle cx="9" cy="9" r="6.5" fill="white" strokeWidth="5" stroke={p.color} />
              </svg>
              {tappable ? (
                <button
                  type="button"
                  tabIndex={-1}
                  className="ml-partner-map__tag is-tappable"
                  data-province={p.label}
                  style={at(p.tag)}
                >
                  {p.label}
                </button>
              ) : (
                <span className="ml-partner-map__tag" style={at(p.tag)}>
                  {p.label}
                </span>
              )}
            </div>
          );
        })}
        {map.captions.map((c) => (
          <span
            key={c.text}
            className={`ml-partner-map__caption${c.edge === 'right' ? ' ml-partner-map__caption--edge' : ''}`}
            style={at(c.at)}
            aria-hidden="true"
          >
            {c.text}
          </span>
        ))}
        {tip && tipBox && (
          <div className="ml-partner-map__tooltip" style={tipBox} aria-hidden="true">
            <strong>{tip.name}</strong>
            {tip.note ? (
              <p>{tip.note}</p>
            ) : (
              <ul>
                {tip.partners.map((p) => (
                  <li key={p.slug}>{p.mapName}</li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>

      {/* Chạm vào tỉnh (điện thoại / tablet): thông tin hiện ngay dưới bản đồ. */}
      <div className="ml-partner-map__panel-slot" aria-live="polite">
        {docked && (
          <div className="ml-partner-map__panel">
            <span
              className="ml-partner-map__swatch"
              style={{ background: docked.partners[0].legend.color }}
              aria-hidden="true"
            />
            <div className="ml-partner-map__panel-body">
              <strong>{docked.name}</strong>
              {docked.note ? (
                <p>{docked.note}</p>
              ) : (
                <ul>
                  {docked.partners.map((p) => (
                    <li key={p.slug}>{p.mapName}</li>
                  ))}
                </ul>
              )}
            </div>
            <button type="button" className="ml-partner-map__panel-close" aria-label="Đóng" onClick={onClear}>
              ×
            </button>
          </div>
        )}
      </div>

      <ul className="ml-partner-map__legend">
        {legend.map((item) => (
          <li key={item.id}>
            <span className="ml-partner-map__swatch" style={{ background: item.color }} aria-hidden="true" />
            <span>
              <span>{item.label}</span> · <span>{item.text}</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
