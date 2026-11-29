// Figma: "Tác động" (351:3130) – "Các sự kiện về MEDI-LINK", hàng 2 thẻ sự kiện.
import { linkProps } from '@core/ui/linkProps.js';
import { useEvents } from '../controllers/useEvents.js';
import './events.scss';

// `compact` (trang Về MEDI-LINK): trên điện thoại ảnh thẻ hẹp hơn — 104 thay vì 132 (Figma mobile 423:1222).
export default function EventsSection({ compact = false }) {
  const data = useEvents();

  return (
    <section
      id="su-kien"
      className={`ml-events section-x${compact ? ' ml-events--compact' : ''}`}
      aria-labelledby="ml-events-title"
    >
      <div className="section-inner">
        <h2 id="ml-events-title" className="ml-events__title">
          {data.title}
        </h2>

        <div className="ml-events__list">
          {data.items.map((item) => (
            <article className="ml-event" key={item.id}>
              <div className="ml-event__media">
                {item.image ? (
                  <img src={item.image.src} alt={item.image.alt} width="200" height="180" loading="lazy" />
                ) : (
                  <span className="ml-event__placeholder">{data.imagePlaceholder}</span>
                )}
              </div>

              <div className="ml-event__body">
                <p className="ml-event__meta">{item.meta}</p>
                <h3 className="ml-event__title">{item.title}</h3>
                <p className="ml-event__excerpt">{item.excerpt}</p>
                <a className="ml-event__more" {...linkProps(item.href)}>
                  {data.readMore}
                  <span aria-hidden="true">→</span>
                </a>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
