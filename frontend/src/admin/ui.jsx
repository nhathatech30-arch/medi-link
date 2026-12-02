// Thành phần giao diện dùng chung cho trang quản trị (dựa trên Bootstrap).
import { createContext, useCallback, useContext, useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

// Tải dữ liệu; reload() gọi lại. Kết quả của lần gọi cũ bị bỏ qua.
export function useLoad(loader, deps) {
  const [state, setState] = useState({ data: null, error: '', loading: true });
  const latest = useRef(0);

  const reload = useCallback(async () => {
    latest.current += 1;
    const call = latest.current;
    setState((s) => ({ ...s, loading: true, error: '' }));
    try {
      const data = await loader();
      if (call === latest.current) setState({ data, error: '', loading: false });
    } catch (err) {
      if (call === latest.current) setState((s) => ({ ...s, error: err.message, loading: false }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  useEffect(() => {
    reload();
  }, [reload]);

  return { ...state, reload };
}

export function LoadState({ loading, error, data, reload, children }) {
  if (error && !data) {
    return (
      <Alert>
        {error}{' '}
        <button type="button" className="btn btn-sm btn-outline-danger ms-2" onClick={reload}>
          Thử lại
        </button>
      </Alert>
    );
  }
  if (!data) return loading ? <Spinner /> : null;
  return (
    <>
      {error && <Alert>{error}</Alert>}
      {children}
    </>
  );
}

// Gợi ý dưới mọi ô nhập nhiều dòng.
export const LINE_BREAK_HINT = 'Xuống dòng: nhấn Enter hoặc gõ dấu |. Chừa một dòng trống để tách đoạn.';

export const Spinner = () => (
  <div className="text-center py-5" role="status">
    <span className="spinner-border text-primary" aria-hidden="true" />
    <span className="visually-hidden">Đang tải…</span>
  </div>
);

export function Alert({ kind = 'danger', children, className = '' }) {
  if (!children) return null;
  return (
    <div className={`alert alert-${kind} ${className}`} role={kind === 'danger' ? 'alert' : 'status'}>
      {children}
    </div>
  );
}

export function Field({ label, error, hint, required, children, className = 'mb-3' }) {
  const id = useId();
  return (
    <div className={className}>
      {label && (
        <label className="form-label fw-semibold" htmlFor={id}>
          {label}
          {required && <span className="text-danger"> *</span>}
        </label>
      )}
      {children({ id, 'aria-invalid': Boolean(error), invalid: error ? ' is-invalid' : '' })}
      {error && <div className="invalid-feedback d-block">{error}</div>}
      {hint && <div className="form-text">{hint}</div>}
    </div>
  );
}

export function TextInput({ label, error, hint, required, value, onChange, multiline, className, ...rest }) {
  return (
    <Field label={label} error={error} hint={hint} required={required} className={className}>
      {({ invalid, ...a11y }) => {
        const Control = multiline ? 'textarea' : 'input';
        return (
          <Control
            {...a11y}
            {...rest}
            className={`form-control${invalid}`}
            value={value}
            rows={multiline ? 3 : undefined}
            onChange={(e) => onChange(e.target.value)}
          />
        );
      }}
    </Field>
  );
}

export function Select({ label, error, hint, required, value, onChange, options, placeholder, className }) {
  return (
    <Field label={label} error={error} hint={hint} required={required} className={className}>
      {({ invalid, ...a11y }) => (
        <select {...a11y} className={`form-select${invalid}`} value={value} onChange={(e) => onChange(e.target.value)}>
          {placeholder !== undefined && <option value="">{placeholder}</option>}
          {options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      )}
    </Field>
  );
}

export function Check({ label, checked, onChange }) {
  const id = useId();
  return (
    <div className="form-check mb-2">
      <input
        id={id}
        type="checkbox"
        className="form-check-input"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
      />
      <label className="form-check-label" htmlFor={id}>
        {label}
      </label>
    </div>
  );
}

// Hộp thoại dùng thẻ <dialog> của trình duyệt (tự khoá tiêu điểm, đóng bằng Esc).
export function Modal({ title, onClose, children, wide }) {
  const ref = useRef(null);
  const titleId = useId();
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog.open) dialog.showModal();
  }, []);
  // Đưa ra ngoài <body>: hộp thoại mở từ trong một form không được lồng form trong form.
  return createPortal(
    <dialog
      ref={ref}
      className={`adm-modal${wide ? ' adm-modal--wide' : ''}`}
      aria-labelledby={titleId}
      onCancel={(e) => {
        e.preventDefault();
        e.stopPropagation();
        onClose();
      }}
    >
      <div className="adm-modal__head">
        <h2 id={titleId} className="h5 m-0">
          {title}
        </h2>
        <button type="button" className="btn-close" aria-label="Đóng" onClick={onClose} />
      </div>
      <div className="adm-modal__body">{children}</div>
    </dialog>,
    document.body,
  );
}

const ConfirmContext = createContext(null);
// const confirm = useConfirm(); if (await confirm({ title, text, action, danger })) …
export const useConfirm = () => useContext(ConfirmContext);

export function ConfirmProvider({ children }) {
  const [request, setRequest] = useState(null);
  const confirm = useCallback((options) => new Promise((resolve) => setRequest({ ...options, resolve })), []);
  const answer = (value) => {
    request.resolve(value);
    setRequest(null);
  };
  return (
    <ConfirmContext.Provider value={confirm}>
      {children}
      {request && (
        <Modal title={request.title} onClose={() => answer(false)}>
          <p>{request.text}</p>
          <div className="d-flex justify-content-end gap-2">
            <button type="button" className="btn btn-outline-secondary" onClick={() => answer(false)}>
              Huỷ
            </button>
            <button
              type="button"
              className={`btn btn-${request.danger ? 'danger' : 'primary'}`}
              onClick={() => answer(true)}
            >
              {request.action ?? 'Đồng ý'}
            </button>
          </div>
        </Modal>
      )}
    </ConfirmContext.Provider>
  );
}

// Theo dõi phần đang sửa dở để hỏi lại trước khi chuyển trang.
const DirtyContext = createContext(null);
export const useDirtyRegistry = () => useContext(DirtyContext);

export function DirtyProvider({ children }) {
  const dirty = useRef(new Set());
  const [registry] = useState(() => ({
    set(key, value) {
      if (value) dirty.current.add(key);
      else dirty.current.delete(key);
    },
    any: () => dirty.current.size > 0,
    clear: () => dirty.current.clear(),
  }));
  useEffect(() => {
    const warn = (e) => {
      if (registry.any()) {
        e.preventDefault();
        e.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [registry]);
  return <DirtyContext.Provider value={registry}>{children}</DirtyContext.Provider>;
}

export function useDirty(dirty) {
  const registry = useDirtyRegistry();
  const key = useId();
  useEffect(() => {
    registry.set(key, dirty);
    return () => registry.set(key, false);
  }, [registry, key, dirty]);
}

export const formatDate = (value) =>
  value ? new Date(value).toLocaleString('vi-VN', { dateStyle: 'short', timeStyle: 'short' }) : '—';

export const moveItem = (list, from, to) => {
  const next = [...list];
  next.splice(to, 0, ...next.splice(from, 1));
  return next;
};

export function MoveButtons({ index, count, onMove, disabled }) {
  return (
    <span className="btn-group btn-group-sm">
      <button
        type="button"
        className="btn btn-outline-secondary"
        disabled={disabled || index === 0}
        onClick={() => onMove(index, index - 1)}
        aria-label="Chuyển lên"
      >
        ↑
      </button>
      <button
        type="button"
        className="btn btn-outline-secondary"
        disabled={disabled || index === count - 1}
        onClick={() => onMove(index, index + 1)}
        aria-label="Chuyển xuống"
      >
        ↓
      </button>
    </span>
  );
}
