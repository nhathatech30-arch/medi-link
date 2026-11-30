// Figma: "Đội ngũ chuyên gia" (281:1372) – nền ảnh phủ xanh đậm, lưới thẻ chuyên gia căn giữa.
import { useExperts } from '../controllers/useExperts.js';
import './experts.scss';

export default function ExpertsSection() {
  const data = useExperts();

  return (
    <section
      id="chuyen-gia"
      className="ml-experts section-x"
      style={{ '--ml-experts-bg': `url(${data.background})` }}
      aria-labelledby="ml-experts-title"
    >
      <div className="section-inner">
        <header className="ml-experts__head">
          <h2 id="ml-experts-title" className="ml-experts__title">
            {data.title.map((part, i) => (
              <span key={i} className={part.accent ? 'is-accent' : undefined}>
                {part.text}
              </span>
            ))}
          </h2>
          <p className="ml-experts__desc">{data.description}</p>
        </header>

        <ul className="ml-experts__list">
          {data.items.map((expert) => (
            <li className={`ml-expert${expert.mobileLast ? ' ml-expert--mobile-last' : ''}`} key={expert.id}>
              <div className={`ml-expert__photo${expert.photo ? '' : ' is-empty'}`}>
                {expert.photo && (
                  <img src={expert.photo.src} alt={expert.photo.alt ?? expert.name} width="260" height="260" loading="lazy" />
                )}
              </div>
              <p className="ml-expert__name">{expert.name}</p>
              <p className="ml-expert__role">{expert.role}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
