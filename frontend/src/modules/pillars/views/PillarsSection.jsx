// Figma: "Ba trụ cột" (281:772)
import SmartLink from '@core/ui/SmartLink.jsx';
import { usePillars } from '../controllers/usePillars.js';
import './pillars.scss';

export default function PillarsSection() {
  const { section, items, count } = usePillars();

  // Cờ ẩn/hiện trong pillars.model.js (`pillarsSection.hidden`).
  if (section.hidden) return null;

  return (
    <section id="ba-tru-cot" className="ml-pillars">
      <div className="ml-pillars__head section-x">
        <h2 className="ml-pillars__title">
          {section.title.map((part) => (
            <span key={part.text} className={part.accent ? 'text-accent' : undefined}>
              {part.text}
            </span>
          ))}
        </h2>
        <p className="ml-pillars__desc">
          {section.description}
          <br />
          {section.hint}
        </p>
      </div>

      <div className={`ml-pillars__stage${count === 2 ? ' ml-pillars__stage--two' : ''}`}>
        <img className="ml-pillars__wave" src={section.wave} alt="" width="1611.97" height="153.257" />

        {items.map((p) => (
          <div className="ml-pillar" key={p.id} style={p.style}>
            <h3 className="ml-pillar__heading">
              <SmartLink className="ml-pillar__label" href={p.href}>
                {p.name}
              </SmartLink>
            </h3>
            <SmartLink className="ml-pillar__node" href={p.href} tabIndex={-1} aria-hidden="true">
              <img src={p.icon.src} alt="" width={p.icon.width} height={p.icon.height} />
            </SmartLink>
            <div className="ml-pillar__desc">
              <p className="ml-pillar__kicker">{p.kicker}</p>
              <p className="ml-pillar__text">{p.description}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
