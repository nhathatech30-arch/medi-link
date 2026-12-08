// Figma "Nội dung chính" (532:408): cột bài viết (tin nổi bật, tab lọc, danh sách) và cột danh mục.
// Ngày đăng, tên báo trong Figma chưa có dữ liệu nên không hiện.
import { useRef } from 'react';
import SmartLink from '@core/ui/SmartLink.jsx';
import { useNews } from '../controllers/useNews.js';
import { newsSection, newsTabs, newsExplore, newsContact } from '../models/news.model.js';
import './news.scss';

function Media({ image, placeholder, className }) {
  return (
    <div className={`ml-news__media ${className}`}>
      {image ? <img src={image.src} alt={image.alt} loading="lazy" /> : <span>{placeholder}</span>}
    </div>
  );
}

// Có link bài viết thì bấm đâu trên thẻ cũng mở (link phủ cả thẻ); chưa có thì chỉ là chữ.
function Title({ as: Tag, item, className }) {
  const linked = item.href && item.href !== '#';
  return (
    <Tag className={className}>
      {linked ? (
        <SmartLink className="ml-news__link" href={item.href}>
          {item.title}
        </SmartLink>
      ) : (
        item.title
      )}
    </Tag>
  );
}

export default function NewsSection() {
  const { featured, imagePlaceholder, articles, tabId, selectTab, page, pageCount, setPage } = useNews();
  const listRef = useRef(null);

  const goTo = (next) => {
    setPage(next);
    listRef.current.scrollIntoView({ block: 'start' });
  };

  return (
    <section className="ml-news section-x">
      <div className="ml-news__inner section-inner">
        <div className="ml-news__main">
          {featured && (
            <article className="ml-news-featured">
              <Media image={featured.image} placeholder={imagePlaceholder} className="ml-news-featured__media" />
              <p className="ml-news-featured__label">{newsSection.featuredLabel}</p>
              <Title as="h2" item={featured} className="ml-news-featured__title" />
              <p className="ml-news-featured__excerpt">{featured.excerpt}</p>
            </article>
          )}

          <div className="ml-news__bar" ref={listRef}>
            <h2 className="ml-news__heading">{newsSection.listTitle}</h2>
            <div className="ml-news__tabs" role="group" aria-label={newsSection.listTitle}>
              {newsTabs.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  className="ml-news__tab"
                  aria-pressed={tab.id === tabId}
                  onClick={() => selectTab(tab.id)}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {articles.length === 0 ? (
            <p className="ml-news__empty">{newsSection.empty}</p>
          ) : (
            <div className="ml-news__list">
              {articles.map((item) => (
                <article className="ml-news-item" key={item.id}>
                  <Media image={item.image} placeholder={imagePlaceholder} className="ml-news-item__media" />
                  <div className="ml-news-item__body">
                    <p className="ml-news-item__meta">{item.meta}</p>
                    <Title as="h3" item={item} className="ml-news-item__title" />
                    <p className="ml-news-item__excerpt">{item.excerpt}</p>
                  </div>
                </article>
              ))}
            </div>
          )}

          {pageCount > 1 && (
            <nav className="ml-news__pages" aria-label={newsSection.pagination}>
              {Array.from({ length: pageCount }, (_, i) => i + 1).map((n) => (
                <button
                  key={n}
                  type="button"
                  className="ml-news__page"
                  aria-current={n === page ? 'page' : undefined}
                  onClick={() => goTo(n)}
                >
                  {n}
                </button>
              ))}
              <button
                type="button"
                className="ml-news__page"
                aria-label={newsSection.nextPage}
                disabled={page === pageCount}
                onClick={() => goTo(page + 1)}
              >
                →
              </button>
            </nav>
          )}
        </div>

        <aside className="ml-news__aside">
          <div className="ml-news-explore">
            <h2 className="ml-news-explore__title">{newsExplore.title}</h2>
            {newsExplore.links.map((link) => (
              <SmartLink className="ml-news-explore__item" href={link.href} key={link.href}>
                <span className="ml-news-explore__name">
                  {link.title}
                  <span aria-hidden="true">→</span>
                </span>
                <span className="ml-news-explore__desc">{link.description}</span>
              </SmartLink>
            ))}
          </div>

          <div className="ml-news-contact">
            <p className="ml-news-contact__label">{newsContact.label}</p>
            <h2 className="ml-news-contact__title">{newsContact.title}</h2>
            <SmartLink className="ml-news-contact__cta" href={newsContact.cta.href}>
              {newsContact.cta.label}
              <span aria-hidden="true">→</span>
            </SmartLink>
          </div>
        </aside>
      </div>
    </section>
  );
}
