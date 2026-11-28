// C – chọn cách hiển thị video: YouTube, file .mp4 hoặc khung chờ.
import { featuredVideo } from '../models/media.model.js';

export function useFeaturedVideo() {
  const { youtubeId, src } = featuredVideo;
  let kind = 'placeholder';
  if (youtubeId) kind = 'youtube';
  else if (src) kind = 'file';

  return {
    ...featuredVideo,
    kind,
    embedUrl: youtubeId ? `https://www.youtube-nocookie.com/embed/${encodeURIComponent(youtubeId)}` : null,
  };
}
