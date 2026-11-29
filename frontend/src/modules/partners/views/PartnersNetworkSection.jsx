// Figma: "Bệnh viện kết nối" (281:2724) – tiêu đề, bản đồ khu vực và danh sách đối tác (cuộn trong khung cao bằng bản đồ).
// Bấm vào tỉnh trên bản đồ → danh sách cuộn tới và tô sáng các đối tác của tỉnh đó.
import { useEffect, useRef } from 'react';
import SmartLink from '@core/ui/SmartLink.jsx';
import { usePartnersIntro, usePartnerList, useProvinceSelection } from '../controllers/usePartners.js';
import PartnerMap from './PartnerMap.jsx';
import './partners.scss';

// Cuộn trong khung danh sách (desktop); khi danh sách không tự cuộn (mobile) thì cuộn trang.
function scrollToRow(list, row) {
  const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
  if (list.scrollHeight > list.clientHeight + 1) {
    const offset = row.getBoundingClientRect().top - list.getBoundingClientRect().top;
    list.scrollTo({ top: list.scrollTop + offset - 4, behavior });
  } else {
    row.scrollIntoView({ block: 'center', behavior });
  }
}

export default function PartnersNetworkSection() {
  const intro = usePartnersIntro();
  const { partners, placeholder } = usePartnerList();
  const { selection, select, clear } = useProvinceSelection();
  const listRef = useRef(null);
  const highlighted = selection?.name ?? null;

  // Chạm (điện thoại) chỉ hiện tooltip + tô sáng, không kéo trang đi chỗ khác.
  useEffect(() => {
    if (!selection || selection.via === 'touch') return;
    const row = [...listRef.current.children].find((li) => li.dataset.province === selection.name);
    if (row) scrollToRow(listRef.current, row);
  }, [selection]);

  return (
    <section id="mang-luoi" className="ml-partners-network section-x" aria-labelledby="mang-luoi-title">
      <div className="ml-partners-network__inner section-inner">
        <header className="ml-partners-network__heading">
          <h1 id="mang-luoi-title" className="ml-partners-network__title">
            {intro.title}
          </h1>
          <p className="ml-partners-network__desc">{intro.description}</p>
        </header>

        <div className="ml-partners-network__body">
          <PartnerMap selection={selection} onSelect={select} onClear={clear} />

          <div className="ml-partner-list">
            <ul ref={listRef} className="ml-partner-list__scroll" aria-label="Danh sách đối tác theo khu vực">
              {partners.map((p) => (
                <li
                  key={p.slug}
                  data-province={p.province}
                  className={[
                    'ml-partner-row',
                    p.type === 'comingSoon' && 'ml-partner-row--soon',
                    highlighted === p.province && 'is-highlighted',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                >
                  <img
                    className="ml-partner-row__logo"
                    src={p.logoRound ?? placeholder.round}
                    alt={p.logoRound ? `Logo ${p.name}` : ''}
                    width="72"
                    height="72"
                    loading="lazy"
                  />
                  <div className="ml-partner-row__body">
                    <p className="ml-partner-row__place" style={{ color: p.legend.textColor }}>
                      <span className="ml-partner-row__dot" style={{ background: p.legend.color }} aria-hidden="true" />
                      {p.regionLabel} · {p.province}
                    </p>
                    <h3 className="ml-partner-row__name">{p.name}</h3>
                    <p className="ml-partner-row__summary">{p.summary}</p>
                  </div>
                  <div className="ml-partner-row__side">
                    <span className="ml-partner-row__tag">{p.typeInfo.label}</span>
                    {p.detailUrl ? (
                      <SmartLink className="ml-partner-row__link" href={p.detailUrl} aria-label={`Xem chi tiết ${p.name}`}>
                        Xem chi tiết&nbsp;&nbsp;<span aria-hidden="true">→</span>
                      </SmartLink>
                    ) : (
                      <span className="ml-partner-row__link">{p.typeInfo.note}</span>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
