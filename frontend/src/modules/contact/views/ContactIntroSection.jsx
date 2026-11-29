// Figma: "Giới thiệu liên hệ" (283:254) – nhãn, tiêu đề trang và mô tả, căn giữa.
export default function ContactIntroSection({ intro }) {
  return (
    <section className="ml-cpage-intro section-x">
      <div className="ml-cpage-intro__inner section-inner">
        <p className="ml-cpage-intro__eyebrow">{intro.eyebrow}</p>
        <h1 className="ml-cpage-intro__title">{intro.title}</h1>
        <p className="ml-cpage-intro__desc">{intro.description}</p>
      </div>
    </section>
  );
}
