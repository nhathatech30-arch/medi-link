// Figma: "Sứ mệnh và Tầm nhìn" (281:1350) – 2 thẻ trắng trên nền xanh nhạt.
import { useMissionVision } from '../controllers/useAboutPage.js';
import './aboutPage.scss';

export default function MissionVisionSection() {
  const cards = useMissionVision();

  return (
    <section id="su-menh-tam-nhin" className="ml-mission section-x">
      <div className="ml-mission__grid section-inner">
        {cards.map((card) => (
          <article className="ml-mission__card" key={card.id}>
            <p className="ml-mission__label">{card.label}</p>
            <h2 className="ml-mission__title">{card.title}</h2>
            <p className="ml-mission__text">{card.text}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
