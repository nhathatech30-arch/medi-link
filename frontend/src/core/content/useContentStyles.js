// Áp cỡ chữ và màu chữ do người quản trị chọn cho từng ô chữ.
// Máy chủ gửi kèm mỗi khối danh sách `$styled` = [{ text, size?, color? }] (chữ thực sự hiện trên trang).
// Ở đây tìm phần tử hiển thị đúng đoạn chữ đó và gắn style trực tiếp: nên ô chữ mới thêm vào khối nội dung
// tự có tuỳ chọn mà không phải sửa từng view.
//   size  → `zoom` (sm 85%, lg 120%, xl 150% so với cỡ mặc định; tự co theo màn hình như mọi chữ khác)
//   color → `color` (tiêu đề có đoạn tô màu nhấn thì đoạn nhấn giữ màu nhấn)
// Chỉ tìm trong <main> và <footer> (không đụng menu). Hai ô khác nhau có cùng một đoạn chữ thì dùng chung style.
import { useLayoutEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useStyledTexts } from './ContentProvider.jsx';

// Phải khớp TEXT_SCALES ở backend/src/modules/content/services/fields.js.
export const TEXT_SCALES = { sm: 0.85, lg: 1.2, xl: 1.5 };

// Trang quản trị (khối nội dung) tương ứng với từng đường dẫn: ô của chính trang đang xem được ưu tiên
// khi trùng chữ với ô của trang khác (ví dụ ô "Họ" ở form trang chủ và form trang Liên hệ).
const ROUTE_PAGE = { '/': 'home', '/ve-medi-link': 'about', '/center': 'center', '/doi-tac': 'partners', '/lien-he': 'contact' };

const SKIP = new Set(['SCRIPT', 'STYLE', 'SVG', 'IMG', 'VIDEO', 'IFRAME', 'NOSCRIPT', 'INPUT', 'TEXTAREA', 'SELECT', 'OPTION']);

// Bỏ ký tự nối vô hình chèn trong "MEDI-LINK" (useBrandNoBreak) và gộp khoảng trắng.
const normalize = (text) => text.replace(/⁠/g, '').replace(/\s+/g, ' ').trim();

// Chữ của phần tử, bỏ phần con aria-hidden (mũi tên →, biểu tượng).
function textOf(el) {
  if (!el.querySelector('[aria-hidden="true"]')) return el.textContent;
  let out = '';
  const walk = (node) => {
    node.childNodes.forEach((child) => {
      if (child.nodeType === Node.TEXT_NODE) out += child.nodeValue;
      else if (child.nodeType === Node.ELEMENT_NODE && child.getAttribute('aria-hidden') !== 'true') walk(child);
    });
  };
  walk(el);
  return out;
}

// Đặt (hoặc bỏ) cỡ chữ / màu cho phần tử theo đúng style này.
function paint(el, style) {
  el.style.zoom = style.size && TEXT_SCALES[style.size] ? String(TEXT_SCALES[style.size]) : '';
  el.style.color = style.color ?? '';
  el.dataset.mlStyled = '1';
}

// Nhiều ô khác nhau có cùng một đoạn chữ (ví dụ các thẻ còn chữ mẫu giống nhau): phần tử thứ n trên trang
// nhận style của ô thứ n (theo thứ tự trong dữ liệu). Chỉ có một ô thì áp cho mọi chỗ hiện đoạn chữ đó.
export function applyContentStyles(styled, routePage, roots = document.querySelectorAll('main, footer')) {
  if (styled.length === 0) return 0;
  const byText = new Map();
  // Ô của trang đang xem xếp trước (sort ổn định nên thứ tự trong dữ liệu được giữ).
  [...styled]
    .sort((a, b) => Number(b.page === routePage) - Number(a.page === routePage))
    .forEach((s) => {
      const key = normalize(s.text);
      if (key) byText.set(key, [...(byText.get(key) ?? []), s]); // ô để trống thì không có chữ nào để tìm
    });

  const found = [];
  roots.forEach((root) => {
    root.querySelectorAll('*').forEach((el) => {
      if (SKIP.has(el.tagName.toUpperCase()) || el.closest('svg, [data-no-style]')) return; // data-no-style: vùng không áp style
      const key = normalize(textOf(el));
      if (byText.has(key)) found.push({ el, key });
    });
  });

  // Giữ phần tử sâu nhất: <p><span>chữ</span></p> chỉ áp cho <span>.
  const kept = found.filter((c) => !found.some((o) => o !== c && o.key === c.key && c.el.contains(o.el)));
  const used = new Map();
  kept.forEach(({ el, key }) => {
    const list = byText.get(key);
    const n = used.get(key) ?? 0;
    used.set(key, n + 1);
    paint(el, list.length === 1 ? list[0] : list[Math.min(n, list.length - 1)]);
  });
  return kept.length;
}

export function useContentStyles() {
  const styled = useStyledTexts();
  const routePage = ROUTE_PAGE[useLocation().pathname];

  useLayoutEffect(() => {
    if (styled.length === 0) return undefined;
    applyContentStyles(styled, routePage);

    // Nội dung mới (đổi trang, đổi tab lọc, nạp thêm…) thì áp lại; gộp nhiều thay đổi vào một lần vẽ.
    let frame = 0;
    const observer = new MutationObserver(() => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => applyContentStyles(styled, routePage));
    });
    observer.observe(document.body, { childList: true, characterData: true, subtree: true });
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [styled, routePage]);
}
