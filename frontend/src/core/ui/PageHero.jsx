// Hero dùng chung cho các trang trụ cột (Center, Academy): tiêu đề nhiều đoạn (đoạn `accent` tô màu nhấn),
// mô tả, nút CTA và ribbon nền. Nội dung lấy từ model của từng module.
import SmartLink from './SmartLink.jsx';
import './pageHero.scss';

// `className` (không bắt buộc): class riêng của từng trang để chỉnh nhỏ, ví dụ cỡ tiêu đề trên điện thoại.
export default function PageHero({ title, description, cta, background, className }) {
  return (
    <section id="top" className={`ml-page-hero section-x${className ? ` ${className}` : ''}`}>
      <img className="ml-page-hero__bg" src={background} alt="" aria-hidden="true" />
      <div className="ml-page-hero__inner section-inner">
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
