// Figma: "Hero" (281:475)
import { useHero } from '../controllers/useAbout.js';
import './about.scss';

export default function HeroSection() {
  const hero = useHero();

  return (
    <section
      id="top"
      className="ml-hero section-x"
      // Ảnh nền qua biến CSS để about.scss đổi sang bản dọc trên điện thoại.
      style={{ '--ml-hero-bg': `url(${hero.background})`, '--ml-hero-bg-mobile': `url(${hero.backgroundMobile})` }}
    >
      <div className="ml-hero__inner section-inner">
        <div className="ml-hero__copy">
          <h1 className="ml-hero__title">
            {hero.title.map((part, i) => (
              <span key={i} className={part.accent ? 'text-accent' : undefined}>
                {part.text}
              </span>
            ))}
          </h1>
          <p className="ml-hero__lead">{hero.lead}</p>
          <p className="ml-hero__desc">{hero.description}</p>
        </div>

        <div className="ml-hero__media">
          <img src={hero.image.src} alt={hero.image.alt} width="468" height="497" />
        </div>
      </div>
    </section>
  );
}
