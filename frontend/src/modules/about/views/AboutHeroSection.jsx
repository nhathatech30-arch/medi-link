// Figma: "Hero" trang Về MEDI-LINK (281:1311) – tiêu đề + mô tả trên nền ribbon.
import { useAboutHero } from '../controllers/useAboutPage.js';
import './aboutPage.scss';

export default function AboutHeroSection() {
  const hero = useAboutHero();

  return (
    <section id="top" className="ml-about-hero section-x">
      <img className="ml-about-hero__bg" src={hero.background} alt="" aria-hidden="true" />
      <div className="ml-about-hero__inner section-inner">
        <h1 className="ml-about-hero__title">
          {hero.title.map((part, i) => (
            <span key={i} className={part.accent ? 'text-accent' : undefined}>
              {part.text}
            </span>
          ))}
        </h1>
        <p className="ml-about-hero__desc">{hero.description}</p>
      </div>
    </section>
  );
}
