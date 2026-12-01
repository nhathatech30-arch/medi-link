// C – chọn cách hiển thị khối media: YouTube, file .mp4, ảnh tĩnh hoặc khung chờ.
import { useBlock } from '@core/content/ContentProvider.jsx';
import { featuredMedia } from '../models/media.model.js';

// Khối nội dung tương ứng ở trang quản trị.
const BLOCKS = { home: ['home', 'video'], about: ['about', 'banner'] };

export function useFeaturedVideo(source = 'home') {
  const name = BLOCKS[source] ? source : 'home';
  const media = useBlock(...BLOCKS[name], featuredMedia[name]);
  const { youtubeId, src, image } = media;

  // Video tải lên được ưu tiên hơn link YouTube; có ảnh thì làm ảnh chờ trước khi phát.
  let kind = 'placeholder';
  if (src) kind = 'file';
  else if (youtubeId) kind = 'youtube';
  else if (image?.src) kind = 'image';

  return {
    ...media,
    poster: media.poster ?? image?.src ?? null,
    kind,
    embedUrl: youtubeId ? `https://www.youtube-nocookie.com/embed/${encodeURIComponent(youtubeId)}` : null,
  };
}
