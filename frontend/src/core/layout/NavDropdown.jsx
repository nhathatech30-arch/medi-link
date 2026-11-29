// Figma: "Nav · 3 trụ cột (dropdown)" (327:163)
// - Desktop (có chuột, ≥ 992px): rê chuột vào thì mở; rê ra ngoài thì chờ CLOSE_DELAY rồi mới đóng,
//   để di chuột từ nút xuống menu (hoặc lỡ tay ra ngoài một chút) không làm menu tắt ngay. Bấm nút cũng mở/đóng.
// - Điện thoại/tablet: bấm nút để mở, bấm lại hoặc bấm ra ngoài thì đóng.
// - Luôn đóng khi nhấn Esc hoặc chọn một mục.
// Menu luôn nằm trong DOM để CSS chạy hiệu ứng mờ dần + trượt xuống (layout.scss); khi đóng thì
// `visibility: hidden` nên không bấm / tab tới được.
// Mục con có `hidden: true` trong site.js không hiện trên menu (trang và route vẫn giữ).
import { useCallback, useEffect, useId, useRef, useState } from 'react';
import SmartLink from '@core/ui/SmartLink.jsx';

const CLOSE_DELAY = 300; // ms

const canHover = () => window.matchMedia('(hover: hover) and (min-width: 992px)').matches;

export default function NavDropdown({ item, onNavigate }) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);
  const buttonRef = useRef(null);
  const closeTimer = useRef(null);
  const menuId = useId();
  const children = item.children.filter((child) => !child.hidden);

  const cancelClose = useCallback(() => {
    clearTimeout(closeTimer.current);
    closeTimer.current = null;
  }, []);

  const scheduleClose = () => {
    cancelClose();
    closeTimer.current = setTimeout(() => setOpen(false), CLOSE_DELAY);
  };

  // Dọn hẹn giờ khi rời trang.
  useEffect(() => cancelClose, [cancelClose]);

  useEffect(() => {
    if (!open) return undefined;
    const onPointerDown = (e) => {
      if (!rootRef.current?.contains(e.target)) setOpen(false);
    };
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const toggle = () => {
    cancelClose();
    setOpen((v) => !v);
  };

  const choose = () => {
    cancelClose();
    setOpen(false);
    onNavigate?.();
  };

  return (
    <li
      ref={rootRef}
      className={`nav-item ml-dropdown${open ? ' is-open' : ''}`}
      onMouseEnter={() => {
        if (!canHover()) return;
        cancelClose();
        setOpen(true);
      }}
      onMouseLeave={() => canHover() && scheduleClose()}
    >
      <button
        ref={buttonRef}
        type="button"
        className="nav-link ml-dropdown__toggle"
        aria-expanded={open}
        aria-controls={menuId}
        onClick={toggle}
      >
        {item.label}
        <span className="ml-dropdown__caret" aria-hidden="true">
          ▾
        </span>
      </button>

      <ul id={menuId} className="ml-dropdown__menu">
        {children.map((child) => (
          <li key={child.label}>
            <SmartLink className="ml-dropdown__item" href={child.href} onClick={choose}>
              <span className="ml-dropdown__title">{child.label}</span>
              <span className="ml-dropdown__desc">{child.description}</span>
            </SmartLink>
          </li>
        ))}
      </ul>
    </li>
  );
}
