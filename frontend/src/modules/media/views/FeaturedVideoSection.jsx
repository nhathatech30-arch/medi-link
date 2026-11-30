// Figma: "Banner ảnh" – tiêu đề + khung media 1240 × 380.
//   source="home"  → video trang chủ (351:2905)
//   source="about" → ảnh banner trang Về MEDI-LINK (281:1359); `spaced` thêm khoảng trắng 72px phía dưới.
import { useId } from 'react';
import { useFeaturedVideo } from '../controllers/useFeaturedVideo.js';
import './media.scss';

export default function FeaturedVideoSection({ source = 'home', spaced = false }) {
  const media = useFeaturedVideo(source);
  const titleId = useId();
  const isPlayer = media.kind === 'youtube' || media.kind === 'file';

  return (
    <section className={`ml-video section-x${spaced ? ' ml-video--spaced' : ''}`} aria-labelledby={titleId}>
      <div className="section-inner">
        <h2 id={titleId} className="ml-video__title">
          {media.title}
        </h2>

        <div className={`ml-video__frame${isPlayer ? ' ml-video__frame--player' : ''}`}>
          {media.kind === 'youtube' && (
            <iframe
              src={media.embedUrl}
              title={media.title}
              loading="lazy"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
            />
          )}
          {media.kind === 'file' && (
            <video src={media.src} poster={media.poster ?? undefined} controls preload="metadata">
              {media.title}
            </video>
          )}
          {media.kind === 'image' && <img src={media.image.src} alt={media.image.alt ?? ''} loading="lazy" />}
          {media.kind === 'placeholder' && <span className="ml-video__placeholder">{media.placeholder}</span>}
        </div>
      </div>
    </section>
  );
}
