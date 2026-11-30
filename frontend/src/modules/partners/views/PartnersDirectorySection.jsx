// Figma: "Bộ lọc" (281:2663) + "Danh sách đối tác" (281:2672) – tab lọc theo nhóm và lưới thẻ đối tác.
// Lưới chia 2 nhóm: đối tác chính thức, rồi ghi chú "Đối tác tiềm năng" (452:242) và các đối tác tiềm năng.
import SmartLink from '@core/ui/SmartLink.jsx';
import { usePartnerFilter } from '../controllers/usePartners.js';
import './partners.scss';

function PartnerCard({ p, placeholder }) {
  return (
    <li className={`ml-partner-card${p.comingSoon ? ' ml-partner-card--soon' : ''}`}>
      <div className={`ml-partner-card__logo${p.logo ? '' : ' is-empty'}`}>
        {p.logo ? (
          <img src={p.logo} alt={`Logo ${p.name}`} loading="lazy" />
        ) : (
          <span>{p.logoText ?? placeholder.text}</span>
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
        <span className="ml-partner-card__link">{p.linkText}</span>
      )}
    </li>
  );
}

export default function PartnersDirectorySection() {
  const { tabs, active, setActive, official, potential, isEmpty, note, emptyText, placeholder } = usePartnerFilter();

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

        <div id="danh-sach-panel" className="ml-partners-directory__panel" role="tabpanel" aria-labelledby={`tab-${active}`}>
          {isEmpty && <p className="ml-partners-directory__empty">{emptyText}</p>}

          {official.length > 0 && (
            <ul className="ml-partner-grid">
              {official.map((p) => (
                <PartnerCard key={p.slug} p={p} placeholder={placeholder} />
              ))}
            </ul>
          )}

          {potential.length > 0 && (
            <>
              <div className="ml-partner-note">
                <h2 className="ml-partner-note__title">{note.title}</h2>
                <p className="ml-partner-note__text">{note.text}</p>
              </div>
              <ul className="ml-partner-grid">
                {potential.map((p) => (
                  <PartnerCard key={p.slug} p={p} placeholder={placeholder} />
                ))}
              </ul>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
