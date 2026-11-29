// Figma: "Khung bản đồ khu vực" (281:2729) – bản đồ 34 tỉnh export từ Figma, ghim + nhãn + chú giải lấy từ model.
// Tương tác (không đổi bố cục / màu Figma):
// - rê chuột / focus bàn phím vào tỉnh có đối tác: tỉnh sáng lên + tooltip (tên tỉnh, đối tác ở đó);
// - bấm (hoặc Enter): báo `onSelect` để danh sách bên phải cuộn tới và tô sáng đối tác của tỉnh;
// - chạm (điện thoại): hiện tooltip, chạm ra ngoài để đóng.
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { usePartnerMap } from '../controllers/usePartners.js';

const pct = (value, total) => `${(value / total) * 100}%`;
const clamp = (v, min, max) => Math.min(max, Math.max(min, v));

// id trong SVG Figma ghi từng byte UTF-8 thành mã số ("T&#225;&#187;&#137;nh" = "Tỉnh"). Giải mã ngay trên chuỗi
// SVG trước khi chèn — nếu để trình duyệt đọc, các mã 128–159 bị đổi theo bảng Windows-1252 và không giải mã lại được.
const utf8 = new TextDecoder();
function decodeSvgIds(svg) {
  return svg.replace(/ id="([^"]*)"/g, (whole, raw) => {
    if (!raw.includes('&#')) return whole;
    const bytes = [];
    raw.replace(/&#(\d+);|([\s\S])/g, (_, num, ch) => {
      if (num) bytes.push(Number(num));
      else bytes.push(...new TextEncoder().encode(ch));
      return '';
    });
    const text = utf8.decode(Uint8Array.from(bytes)).replace(/[&"<]/g, (c) => `&#${c.charCodeAt(0)};`);
    return ` id="${text}"`;
  });
}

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
  const tipName = hovered ?? focused ?? (selection?.via === 'touch' ? selected : null);
  const tip = tipName ? provinces.get(tipName) : null;

  // Gắn data-province / tabindex / nhãn cho các <path> tỉnh có đối tác (một lần sau khi chèn SVG).
  useLayoutEffect(() => {
    const root = svgRef.current;
    for (const path of root.querySelectorAll('path[id]')) {
      const { id } = path;
      if (!id.startsWith(map.image.provinceIdPrefix)) continue;
      const prov = provinces.get(id.slice(map.image.provinceIdPrefix.length));
      if (!prov) continue;
      path.dataset.province = prov.name;
      path.setAttribute('tabindex', '0');
      path.setAttribute('role', 'button');
      path.setAttribute('aria-label', `${prov.name}: ${prov.lines.join(', ')}`);
    }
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
      if (!e.target.closest?.('[data-province]')) onClear();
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
    <div className="ml-partner-map">
      <header className="ml-partner-map__head">
        <p className="ml-partner-map__eyebrow">{map.eyebrow}</p>
        <h2 className="ml-partner-map__title">{map.title}</h2>
      </header>

      <div className="ml-partner-map__canvas">
        <div
          ref={svgRef}
          className="ml-partner-map__svg"
          role="group"
          aria-label={map.image.alt}
          onPointerDown={(e) => (pointerType.current = e.pointerType)}
          onPointerOver={(e) => e.pointerType === 'mouse' && setHovered(provinceOf(e))}
          onPointerLeave={() => setHovered(null)}
          onFocus={(e) => setFocused(provinceOf(e))}
          onBlur={() => setFocused(null)}
          onClick={handleClick}
          onKeyDown={handleKeyDown}
          dangerouslySetInnerHTML={{ __html: svgMarkup }}
        />
        {pins.map((p) => (
          <div key={p.label} className="ml-partner-map__marker" aria-hidden="true">
            <img
              className="ml-partner-map__pin"
              src={p.legend.pin}
              alt=""
              width="18"
              height="18"
              style={{ ...at(p.pin), width: pct(18, W) }}
            />
            <span className="ml-partner-map__tag" style={at(p.tag)}>
              {p.label}
            </span>
          </div>
        ))}
        {map.captions.map((c) => (
          <span key={c.text} className="ml-partner-map__caption" style={at(c.at)} aria-hidden="true">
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
                  <li key={p.slug}>{p.name}</li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>

      <ul className="ml-partner-map__legend">
        {legend.map((item) => (
          <li key={item.id}>
            <span className="ml-partner-map__swatch" style={{ background: item.color }} aria-hidden="true" />
            <span>
              {item.label} · {item.text}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
