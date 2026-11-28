// Figma: "Trích dẫn lãnh đạo (băng xanh)" (281:1344) – câu trích của người sáng lập + ảnh chân dung tròn.
import { useFounderQuote } from '../controllers/useAboutPage.js';
import './aboutPage.scss';

export default function FounderQuoteSection() {
  const data = useFounderQuote();

  return (
    <section className="ml-quote section-x">
      <div className="ml-quote__inner section-inner">
        <figure className="ml-quote__body">
          <blockquote className="ml-quote__text">
            <p>{data.quote}</p>
          </blockquote>
          <figcaption className="ml-quote__author">{data.author}</figcaption>
        </figure>

        <div className="ml-quote__portrait">
          {data.portrait ? (
            <img src={data.portrait.src} alt={data.portrait.alt ?? ''} width="300" height="300" />
          ) : (
            <span className="ml-quote__placeholder">{data.portraitPlaceholder}</span>
          )}
        </div>
      </div>
    </section>
  );
}
