// Hero dùng chung cho các trang trụ cột (Center, Academy): tiêu đề nhiều đoạn (đoạn `accent` tô màu nhấn),
// mô tả, nút CTA và ribbon nền. Nội dung lấy từ model của từng module.
import SmartLink from './SmartLink.jsx';
import './pageHero.scss';

// `className` (không bắt buộc): class riêng của từng trang để chỉnh nhỏ, ví dụ cỡ tiêu đề trên điện thoại.
// `breadcrumb` (không bắt buộc): [{ label, href }], mục cuối không có `href` là trang đang xem.
export default function PageHero({ title, description, cta, background, className, breadcrumb }) {
  return (
    <section id="top" className={`ml-page-hero section-x${className ? ` ${className}` : ''}`}>
      <img className="ml-page-hero__bg" src={background} alt="" aria-hidden="true" />
      <div className="ml-page-hero__inner section-inner">
        {breadcrumb && (
          <nav className="ml-page-hero__breadcrumb" aria-label="Breadcrumb">
            {breadcrumb.map((item, i) => (
              <span key={item.label}>
                {i > 0 && <span aria-hidden="true">/</span>}
                {item.href ? (
                  <SmartLink href={item.href}>{item.label}</SmartLink>
                ) : (
                  <span aria-current="page">{item.label}</span>
                )}
              </span>
            ))}
          </nav>
        )}
        <h1 className="ml-page-hero__title">
          {title.map((part, i) => (
            <span key={i} className={part.accent ? 'text-accent' : undefined}>
              {part.text}
            </span>
          ))}
        </h1>
        <p className="ml-page-hero__desc">{description}</p>
        {/* `cta.hidden`: tạm ẩn nút nhưng giữ dữ liệu trong model. */}
        {cta && !cta.hidden && (
          <SmartLink className="btn btn-ml ml-page-hero__cta" href={cta.href}>
            {cta.label}
            <span aria-hidden="true">→</span>
          </SmartLink>
        )}
      </div>
    </section>
  );
}
