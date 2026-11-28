// Thuộc tính cho thẻ <a>: liên kết ra ngoài (http/https) mở tab mới, liên kết nội bộ giữ nguyên.
export function linkProps(href) {
  return /^https?:\/\//i.test(href)
    ? { href, target: '_blank', rel: 'noopener noreferrer' }
    : { href };
}
