// Figma: "Nav · 3 trụ cột (dropdown)" (327:163)
// Desktop: mở khi rê chuột hoặc bấm; mobile/tablet (< 992px): bấm để mở panel nổi ngay dưới header.
// Đóng khi bấm ra ngoài, nhấn Esc hoặc chọn một mục.
import { useEffect, useId, useRef, useState } from 'react';
import SmartLink from '@core/ui/SmartLink.jsx';

const canHover = () => window.matchMedia('(hover: hover) and (min-width: 992px)').matches;

export default function NavDropdown({ item, onNavigate }) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);
  const buttonRef = useRef(null);
  const menuId = useId();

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

  const choose = () => {
    setOpen(false);
    onNavigate?.();
  };

  return (
    <li
      ref={rootRef}
      className={`nav-item ml-dropdown${open ? ' is-open' : ''}`}
      onMouseEnter={() => canHover() && setOpen(true)}
      onMouseLeave={() => canHover() && setOpen(false)}
    >
      <button
        ref={buttonRef}
        type="button"
        className="nav-link ml-dropdown__toggle"
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => setOpen((v) => !v)}
      >
        {item.label}
        <span className="ml-dropdown__caret" aria-hidden="true">
          ▾
        </span>
      </button>

      <ul id={menuId} className="ml-dropdown__menu" hidden={!open}>
        {item.children.map((child) => (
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
