// Figma: "Trích dẫn lãnh đạo (băng xanh)" (281:1344) – câu trích của người sáng lập + ảnh chân dung tròn.
// Ảnh phóng to / thu nhỏ theo chiều cao khối chữ: câu trích dài thì ảnh to, ngắn thì ảnh nhỏ lại
// (đo bằng ResizeObserver, giới hạn trong aboutPage.scss).
import { useEffect, useRef, useState } from 'react';
import { useFounderQuote } from '../controllers/useAboutPage.js';
import './aboutPage.scss';

export default function FounderQuoteSection() {
  const data = useFounderQuote();
  const textRef = useRef(null);
  const [textHeight, setTextHeight] = useState(null);

  useEffect(() => {
    const el = textRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return undefined;
    const observer = new ResizeObserver(() => setTextHeight(Math.round(el.getBoundingClientRect().height)));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      className="ml-quote section-x"
      style={textHeight ? { '--quote-text-height': `${textHeight}px` } : undefined}
    >
      <div className="ml-quote__inner section-inner">
        <figure className="ml-quote__body" ref={textRef}>
          <blockquote className="ml-quote__text">
            <p>{data.quote}</p>
          </blockquote>
          <figcaption className="ml-quote__author">{data.author}</figcaption>
        </figure>

        <div className="ml-quote__slot">
          <div className="ml-quote__portrait">
            {data.portrait ? (
              <img src={data.portrait.src} alt={data.portrait.alt ?? ''} width="480" height="480" />
            ) : (
              <span className="ml-quote__placeholder">{data.portraitPlaceholder}</span>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
