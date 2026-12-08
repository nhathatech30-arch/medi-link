// Figma: "Tác động" (351:3130) – "Các sự kiện về MEDI-LINK", hàng 2 thẻ sự kiện.
import { Link } from 'react-router-dom';
import SmartLink from '@core/ui/SmartLink.jsx';
import { useEvents } from '../controllers/useEvents.js';
import './events.scss';

// `compact` (trang Về MEDI-LINK): trên điện thoại ảnh thẻ hẹp hơn — 104 thay vì 132 (Figma mobile 423:1222).
// `limit`: số thẻ tối đa (theo thứ tự admin sắp xếp). `moreHref`: hiện nút "Xem thêm" dẫn tới trang đó.
export default function EventsSection({ page = 'home', compact = false, limit, moreHref }) {
  const data = useEvents(page);
  // Trang không có sự kiện nào đang hiện thì ẩn cả khu.
  if (data.items.length === 0) return null;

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
          {data.items.slice(0, limit).map((item) => (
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
                {/* Chưa có link bài viết thì không hiện "Đọc tiếp". */}
                {item.href && item.href !== '#' && (
                  <SmartLink className="ml-event__more" href={item.href}>
                    {data.readMore}
                    <span aria-hidden="true">→</span>
                  </SmartLink>
                )}
              </div>
            </article>
          ))}
        </div>

        {moreHref && (
          <div className="ml-events__actions">
            <Link className="btn btn-ml ml-events__all" to={moreHref}>
              {data.showMore} <span aria-hidden="true">→</span>
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
