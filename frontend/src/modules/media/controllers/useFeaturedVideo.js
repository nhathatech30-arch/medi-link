// C – chọn cách hiển thị khối media: YouTube, file .mp4, ảnh tĩnh hoặc khung chờ.
import { featuredMedia } from '../models/media.model.js';

export function useFeaturedVideo(source = 'home') {
  const media = featuredMedia[source] ?? featuredMedia.home;
  const { youtubeId, src, image } = media;

  let kind = 'placeholder';
  if (youtubeId) kind = 'youtube';
  else if (src) kind = 'file';
  else if (image?.src) kind = 'image';

  return {
    ...media,
    kind,
    embedUrl: youtubeId ? `https://www.youtube-nocookie.com/embed/${encodeURIComponent(youtubeId)}` : null,
  };
}
