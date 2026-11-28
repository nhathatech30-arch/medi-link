// Figma: "Hero" trang Center (281:1827) – tiêu đề, mô tả và nút báo giá trên nền ribbon.
import SmartLink from '@core/ui/SmartLink.jsx';
import { useCenterHero } from '../controllers/useCenter.js';
import './center.scss';

export default function CenterHeroSection() {
  const hero = useCenterHero();

  return (
    <section id="top" className="ml-center-hero section-x">
      <img className="ml-center-hero__bg" src={hero.background} alt="" aria-hidden="true" />
      <div className="ml-center-hero__inner section-inner">
        <h1 className="ml-center-hero__title">
          {hero.title.map((part, i) => (
            <span key={i} className={part.accent ? 'text-accent' : undefined}>
              {part.text}
            </span>
          ))}
        </h1>
        <p className="ml-center-hero__desc">{hero.description}</p>
        <SmartLink className="btn btn-ml ml-center-hero__cta" href={hero.cta.href}>
          {hero.cta.label}
          <span aria-hidden="true">→</span>
        </SmartLink>
      </div>
    </section>
  );
}
