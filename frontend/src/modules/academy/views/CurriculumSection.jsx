// Figma: "Academy đào tạo những gì?" (281:2140) – 4 nhóm thẻ: Mục tiêu, Đối tượng, Khung chương trình, Lộ trình.
import { useCurriculum } from '../controllers/useAcademy.js';
import './academy.scss';

export default function CurriculumSection() {
  const { section, groups } = useCurriculum();

  return (
    <section id="dao-tao" className="ml-curriculum section-x" aria-labelledby="dao-tao-title">
      <div className="ml-curriculum__bg" style={{ backgroundImage: `url(${section.background})` }} aria-hidden="true" />
      <div className="ml-curriculum__inner section-inner">
        <header className="ml-curriculum__heading">
          <h2 id="dao-tao-title" className="ml-curriculum__title">
            {section.title}
          </h2>
          <p className="ml-curriculum__desc">{section.description}</p>
        </header>

        {groups.map((group) => (
          <div key={group.id} id={group.id} className="ml-curriculum__group">
            <h3 className="ml-curriculum__group-title">{group.title}</h3>
            {group.description && <p className="ml-curriculum__group-desc">{group.description}</p>}
            <ul className={`ml-curriculum__grid ml-curriculum__grid--${group.columns}`}>
              {group.items.map((item) => (
                <li key={item.id} className={`ml-academy-card ml-academy-card--${group.variant}`}>
                  <span className="ml-academy-card__label">{item.label}</span>
                  <h4 className="ml-academy-card__title">{item.title}</h4>
                  <p className="ml-academy-card__desc">{item.description}</p>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
