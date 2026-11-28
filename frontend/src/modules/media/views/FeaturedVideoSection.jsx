// Figma: "Banner ảnh" (351:2905) – tiêu đề + khung video.
import { useFeaturedVideo } from '../controllers/useFeaturedVideo.js';
import './media.scss';

export default function FeaturedVideoSection() {
  const video = useFeaturedVideo();

  return (
    <section className="ml-video section-x" aria-labelledby="ml-video-title">
      <div className="section-inner">
        <h2 id="ml-video-title" className="ml-video__title">
          {video.title}
        </h2>

        <div className="ml-video__frame">
          {video.kind === 'youtube' && (
            <iframe
              src={video.embedUrl}
              title={video.title}
              loading="lazy"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
            />
          )}
          {video.kind === 'file' && (
            <video src={video.src} poster={video.poster ?? undefined} controls preload="metadata">
              {video.title}
            </video>
          )}
          {video.kind === 'placeholder' && <span className="ml-video__placeholder">{video.placeholder}</span>}
        </div>
      </div>
    </section>
  );
}
