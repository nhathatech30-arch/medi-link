// Figma: "Thông tin liên hệ" (283:300) – 4 thẻ: điện thoại, email, địa chỉ, mã số thuế.
// Thẻ có `href` (gọi điện, gửi email, mở bản đồ) thì phần giá trị là liên kết.
import SmartLink from '@core/ui/SmartLink.jsx';

export default function ContactInfoSection({ cards }) {
  return (
    <section className="ml-cpage-info section-x" aria-label="Thông tin liên hệ">
      <ul className="ml-cpage-info__grid section-inner">
        {cards.map((card) => {
          const value = card.lines.map((line, i) => (
            <span key={i} className="d-block">
              {line}
            </span>
          ));
          return (
            <li key={card.id} className="ml-cpage-info__card">
              <span className="ml-cpage-info__icon">
                <img src={card.icon} width="22" height="22" alt="" />
              </span>
              <p className="ml-cpage-info__label">{card.label}</p>
              {card.href ? (
                <SmartLink className="ml-cpage-info__value" href={card.href}>
                  {value}
                </SmartLink>
              ) : (
                <p className="ml-cpage-info__value">{value}</p>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
