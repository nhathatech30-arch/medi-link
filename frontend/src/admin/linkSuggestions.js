// Các trang có sẵn, gợi ý khi nhập liên kết (lấy từ danh sách đường dẫn của website).
import { WEBSITE_LINK_GROUPS } from './guide/siteLinks.js';

export const LINK_LIST_ID = 'adm-link-suggestions';

export const LINK_SUGGESTIONS = WEBSITE_LINK_GROUPS.flatMap((group) =>
  group.links.map((link) => [link.path, link.name]),
);
