// Figma: "Mười hai nhóm dịch vụ SMO" (281:1856).
// Thẻ dùng component "Thẻ dịch vụ" (243:20): State=Default, rê chuột → State=Hover (nền xanh đậm).
import { useServices } from '../controllers/useCenter.js';
import './center.scss';

export default function ServicesSection() {
  const { section, services } = useServices();

  return (
    <section id="dich-vu" className="ml-services section-x" aria-labelledby="dich-vu-title">
      <div className="ml-services__bg" style={{ backgroundImage: `url(${section.background})` }} aria-hidden="true" />
      <div className="ml-services__inner section-inner">
        <header className="ml-services__heading">
          <h2 id="dich-vu-title" className="ml-services__title">
            {section.title.map((part, i) => (
              <span key={i} className={part.accent ? 'text-accent' : undefined}>
                {part.text}
              </span>
            ))}
          </h2>
          <p className="ml-services__desc">{section.description}</p>
        </header>

        <ul className="ml-services__grid">
          {services.map((s) => (
            <li key={s.id} className="ml-service-card">
              <span className="ml-service-card__icon" aria-hidden="true">
                <img src={s.icon} alt="" width="28" height="28" />
              </span>
              <div className="ml-service-card__body">
                <span className="ml-service-card__number">{s.number}</span>
                <h3 className="ml-service-card__title">{s.title}</h3>
                {s.description && <p className="ml-service-card__desc">{s.description}</p>}
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
