// Figma: "Mạng lưới Site" (281:1052)
import SmartLink from '@core/ui/SmartLink.jsx';
import { useHubSpoke } from '../controllers/useNetwork.js';
import './network.scss';

export default function HubSpokeSection() {
  const data = useHubSpoke();

  return (
    <section id="doi-tac" className="ml-network">
      <div className="ml-network__inner section-inner">
        <div className="ml-network__media">
          <img src={data.image.src} alt={data.image.alt} width="630" height="460" />
        </div>

        <div className="ml-network__copy">
          <h2 className="ml-network__title">
            {data.title.map((part, i) => (
              <span key={i} className={part.accent ? 'text-accent' : undefined}>
                {part.text}
              </span>
            ))}
          </h2>
          <p className="ml-network__desc">{data.description}</p>

          {data.roles.map((role, i) => (
            <article className={`ml-role ml-role--${role.tone}`} key={role.id ?? i}>
              <header className="ml-role__head">
                <span className={`ml-role__tag ml-role__tag--${role.tone}`}>{role.tag}</span>
                <h3 className="ml-role__name">{role.name}</h3>
              </header>
              <p className="ml-role__text">{role.text}</p>
            </article>
          ))}

          <SmartLink className="btn btn-ml ml-network__cta" href={data.cta.href}>
            {data.cta.label}&nbsp;&nbsp;<span aria-hidden="true">→</span>
          </SmartLink>
        </div>
      </div>
    </section>
  );
}
