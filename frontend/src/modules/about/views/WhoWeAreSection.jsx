// Figma: "Who we are · new" (199:2)
import SmartLink from '@core/ui/SmartLink.jsx';
import { useWhoWeAre } from '../controllers/useAbout.js';
import './about.scss';

export default function WhoWeAreSection() {
  const data = useWhoWeAre();

  return (
    <section id="gioi-thieu" className="ml-about section-x">
      <div className="ml-about__inner section-inner">
        <div className="ml-about__visual">
          <div className="ml-about__backdrop" />
          <div className="ml-about__photo">
            <img src={data.image.src} alt={data.image.alt} />
          </div>
          <img className="ml-about__dot" src={data.icons.accentDot} alt="" width="100" height="100" />
          <img className="ml-about__ring" src={data.icons.accentRing} alt="" width="56" height="56" />
        </div>

        <div className="ml-about__content">
          <h2 className="ml-about__title">{data.title}</h2>
          <p className="ml-about__desc">{data.description}</p>
          <ul className="ml-about__checklist">
            {data.checklist.map((item) => (
              <li key={item}>
                <img src={data.icons.check} alt="" width="30" height="30" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
          <SmartLink className="btn btn-ml ml-about__cta" href={data.cta.href}>
            {data.cta.label}
          </SmartLink>
        </div>
      </div>
    </section>
  );
}
