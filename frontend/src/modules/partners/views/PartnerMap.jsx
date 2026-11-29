// Figma: "Khung bản đồ khu vực" (281:2729) – bản đồ 34 tỉnh export từ Figma, ghim + nhãn + chú giải lấy từ model.
import { usePartnerMap } from '../controllers/usePartners.js';

const pct = (value, total) => `${(value / total) * 100}%`;

export default function PartnerMap() {
  const { map, legend, pins } = usePartnerMap();
  const { width: W, height: H } = map.image;
  const at = ([x, y]) => ({ left: pct(x, W), top: pct(y, H) });

  return (
    <div className="ml-partner-map">
      <header className="ml-partner-map__head">
        <p className="ml-partner-map__eyebrow">{map.eyebrow}</p>
        <h2 className="ml-partner-map__title">{map.title}</h2>
      </header>

      <div className="ml-partner-map__canvas">
        <img
          className="ml-partner-map__img"
          src={map.image.src}
          alt={map.image.alt}
          width={map.image.width}
          height={map.image.height}
        />
        {pins.map((p) => (
          <div key={p.label} className="ml-partner-map__marker">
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
          <span key={c.text} className="ml-partner-map__caption" style={at(c.at)}>
            {c.text}
          </span>
        ))}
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
