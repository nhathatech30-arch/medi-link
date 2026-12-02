// Khối media lớn: tiêu đề + ảnh / video. Khung luôn theo tỉ lệ thật của ảnh hoặc video (không cắt):
//   source="home"  → video trang chủ (Figma "Banner ảnh" 351:2905)
//   source="about" → ảnh banner trang Về MEDI-LINK (281:1359); `spaced` thêm khoảng trắng 72px phía dưới.
// Chưa có nội dung thì hiện khung chờ 1240 × 380 như thiết kế.
import { useId, useState } from 'react';
import { useFeaturedVideo } from '../controllers/useFeaturedVideo.js';
import './media.scss';

const DEFAULT_RATIO = 16 / 9; // YouTube, hoặc video / ảnh chưa biết kích thước

export default function FeaturedVideoSection({ source = 'home', spaced = false }) {
  const media = useFeaturedVideo(source);
  const titleId = useId();
  // Tỉ lệ đo từ chính ảnh / video khi tải xong, gắn với nguồn để đổi nội dung thì không dùng nhầm số cũ.
  const [measured, setMeasured] = useState(null);

  const origin = media.src || media.image?.src || media.youtubeId || '';
  const fits = media.kind !== 'placeholder';
  const known = media.kind === 'image' && media.image.width > 0 && media.image.height > 0;
  let ratio = known ? media.image.width / media.image.height : DEFAULT_RATIO;
  if (measured?.origin === origin) ratio = measured.ratio;

  const measure = (width, height) => {
    if (width > 0 && height > 0) setMeasured({ origin, ratio: width / height });
  };

  return (
    <section className={`ml-video section-x${spaced ? ' ml-video--spaced' : ''}`} aria-labelledby={titleId}>
      <div className="section-inner">
        <h2 id={titleId} className="ml-video__title">
          {media.title}
        </h2>

        <div
          className={`ml-video__frame${fits ? ' ml-video__frame--fit' : ''}`}
          style={fits ? { '--ratio': ratio.toFixed(5) } : undefined}
        >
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
            <video
              src={media.src}
              poster={media.poster ?? undefined}
              controls
              preload="metadata"
              onLoadedMetadata={(e) => measure(e.currentTarget.videoWidth, e.currentTarget.videoHeight)}
            >
              {media.title}
            </video>
          )}
          {media.kind === 'image' && (
            <img
              src={media.image.src}
              alt={media.image.alt ?? ''}
              width={known ? media.image.width : undefined}
              height={known ? media.image.height : undefined}
              loading="lazy"
              onLoad={(e) => measure(e.currentTarget.naturalWidth, e.currentTarget.naturalHeight)}
            />
          )}
          {media.kind === 'placeholder' && <span className="ml-video__placeholder">{media.placeholder}</span>}
        </div>
      </div>
    </section>
  );
}
