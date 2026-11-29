// Figma: "Bộ lọc" (281:2663) + "Danh sách đối tác" (281:2672) – tab lọc theo nhóm và lưới thẻ đối tác.
import SmartLink from '@core/ui/SmartLink.jsx';
import { usePartnerFilter } from '../controllers/usePartners.js';
import './partners.scss';

export default function PartnersDirectorySection() {
  const { tabs, active, setActive, items, emptyText, placeholder } = usePartnerFilter();

  return (
    <section id="danh-sach" className="ml-partners-directory section-x" aria-label="Danh sách đối tác">
      <div className="section-inner">
        <div className="ml-partner-tabs" role="tablist" aria-label="Lọc theo nhóm đối tác">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              id={`tab-${tab.id}`}
              aria-selected={active === tab.id}
              aria-controls="danh-sach-panel"
              className={`ml-partner-tabs__tab${active === tab.id ? ' is-active' : ''}`}
              onClick={() => setActive(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div id="danh-sach-panel" role="tabpanel" aria-labelledby={`tab-${active}`}>
          {items.length === 0 ? (
            <p className="ml-partners-directory__empty">{emptyText}</p>
          ) : (
            <ul className="ml-partner-grid">
              {items.map((p) => (
                <li key={p.slug} className={`ml-partner-card${p.logo ? '' : ' ml-partner-card--soon'}`}>
                  <div className="ml-partner-card__logo">
                    {p.logo ? (
                      <img src={p.logo} alt={`Logo ${p.name}`} loading="lazy" />
                    ) : (
                      <span>{placeholder.text}</span>
                    )}
                  </div>
                  <p className="ml-partner-card__label">{p.cardLabel}</p>
                  <h3 className="ml-partner-card__name">{p.name}</h3>
                  <p className="ml-partner-card__desc">{p.description}</p>
                  {p.detailUrl ? (
                    <SmartLink className="ml-partner-card__link" href={p.detailUrl} aria-label={`Xem chi tiết ${p.name}`}>
                      Xem chi tiết <span aria-hidden="true">→</span>
                    </SmartLink>
                  ) : (
                    <span className="ml-partner-card__link">{p.typeInfo.note}</span>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
