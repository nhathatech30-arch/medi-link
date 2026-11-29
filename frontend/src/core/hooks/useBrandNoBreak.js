// Không cho trình duyệt ngắt dòng giữa "MEDI-" và "LINK" (dấu gạch nối là điểm được phép xuống dòng,
// nên trên màn hẹp tiêu đề hay bị tách thành "MEDI-" / "LINK").
// Cách làm: chèn ký tự nối vô hình U+2060 (word joiner) sau dấu gạch trong mọi chữ "MEDI-LINK" đang hiển thị.
// Áp dụng một lần ở layout chung + theo dõi nội dung mới (đổi trang, đổi tab lọc…), nên dữ liệu vẫn ghi "MEDI-LINK".
import { useLayoutEffect } from 'react';

const BRAND = 'MEDI-LINK';
const SAFE = 'MEDI-⁠LINK';

function fixTextNode(node) {
  if (node.nodeValue.includes(BRAND)) node.nodeValue = node.nodeValue.replaceAll(BRAND, SAFE);
}

function fixTree(root) {
  if (root.nodeType === Node.TEXT_NODE) return fixTextNode(root);
  if (root.nodeType !== Node.ELEMENT_NODE) return undefined;
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (let n = walker.nextNode(); n; n = walker.nextNode()) fixTextNode(n);
  return undefined;
}

export function useBrandNoBreak() {
  useLayoutEffect(() => {
    fixTree(document.body);
    const observer = new MutationObserver((mutations) => {
      for (const m of mutations) {
        if (m.type === 'characterData') fixTextNode(m.target);
        else m.addedNodes.forEach(fixTree);
      }
    });
    observer.observe(document.body, { subtree: true, childList: true, characterData: true });
    return () => observer.disconnect();
  }, []);
}
