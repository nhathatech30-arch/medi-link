// Figma: "Liên hệ (form)" (283:258) – thẻ gồm ảnh bên trái (281:2468) và form bên phải (283:260).
// Chủ đề là nhóm radio hiển thị dạng chip (dùng phím mũi tên để đổi). Gửi xong: form được thay bằng khối cảm ơn.
import { useEffect, useRef } from 'react';
import Honeypot from '@core/ui/Honeypot.jsx';
import { CONTACT_PAGE_ID_PREFIX } from '../controllers/useContactPage.js';

const fieldId = (name) => `${CONTACT_PAGE_ID_PREFIX}-${name}`;

function ErrorText({ name, error }) {
  if (!error) return null;
  return (
    <p id={`${fieldId(name)}-error`} className="ml-cform__error">
      {error}
    </p>
  );
}

function RequiredMark({ required }) {
  return required ? <span aria-hidden="true"> *</span> : null;
}

function TextField({ field, value, error, onChange, onBlur }) {
  const id = fieldId(field.name);
  const Control = field.multiline ? 'textarea' : 'input';
  return (
    <div className={`ml-cform__field${field.multiline ? ' ml-cform__field--multiline' : ''}`}>
      <label className="ml-cform__label" htmlFor={id}>
        {field.label}
        <RequiredMark required={field.required} />
      </label>
      <Control
        id={id}
        className="ml-cform__input"
        name={field.name}
        type={field.multiline ? undefined : field.type || 'text'}
        inputMode={field.type === 'tel' ? 'tel' : undefined}
        placeholder={field.placeholder}
        autoComplete={field.autoComplete}
        required={field.required}
        value={value}
        onChange={onChange}
        onBlur={onBlur}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
      />
      <ErrorText name={field.name} error={error} />
    </div>
  );
}

function ChoiceField({ field, value, error, setValue }) {
  const id = fieldId(field.name);
  return (
    <fieldset className="ml-cform__field" aria-describedby={error ? `${id}-error` : undefined}>
      <legend className="ml-cform__label">
        {field.label}
        <RequiredMark required={field.required} />
      </legend>
      <div className="ml-cform__chips">
        {field.options.map((opt, i) => (
          <label key={opt.id} className="ml-cform__chip">
            <input
              // Lựa chọn đầu tiên mang id của trường để focus được khi báo lỗi.
              id={i === 0 ? id : undefined}
              type="radio"
              name={field.name}
              value={opt.id}
              checked={value === opt.id}
              onChange={() => setValue(field.name, opt.id)}
              aria-invalid={Boolean(error)}
            />
            <span>{opt.label}</span>
          </label>
        ))}
      </div>
      <ErrorText name={field.name} error={error} />
    </fieldset>
  );
}

function SuccessPanel({ success, onAgain }) {
  const ref = useRef(null);
  // Đưa khối cảm ơn vào tầm nhìn và chuyển focus tới đó để trình đọc màn hình đọc thông báo.
  useEffect(() => {
    ref.current?.focus({ preventScroll: true });
    ref.current?.scrollIntoView({ block: 'center', behavior: 'smooth' });
  }, []);
  return (
    <div ref={ref} className="ml-cform__success" role="status" tabIndex={-1}>
      <span className="ml-cform__success-icon" aria-hidden="true">
        ✓
      </span>
      <h2 className="ml-cform__title">{success.title}</h2>
      <p className="ml-cform__desc">{success.message}</p>
      <button type="button" className="btn btn-ml ml-cform__again" onClick={onAgain}>
        {success.again}
      </button>
    </div>
  );
}

export default function ContactFormSection({
  content,
  fields,
  values,
  errors,
  status,
  hasErrors,
  setValue,
  onChange,
  onBlur,
  onSubmit,
  sendAnother,
}) {
  const sending = status === 'sending';

  // Gom các trường cùng `row` thành một hàng (Họ + Tên, Email + SĐT).
  const groups = [];
  for (const f of fields) {
    const last = groups[groups.length - 1];
    if (f.row && last?.row === f.row) last.items.push(f);
    else groups.push({ row: f.row, items: [f] });
  }

  const renderField = (f) =>
    f.type === 'choice' ? (
      <ChoiceField key={f.name} field={f} value={values[f.name]} error={errors[f.name]} setValue={setValue} />
    ) : (
      <TextField key={f.name} field={f} value={values[f.name]} error={errors[f.name]} onChange={onChange} onBlur={onBlur} />
    );

  return (
    <section id="gui-yeu-cau" className="ml-cpage-form section-x">
      <div className="ml-cpage-form__card section-inner">
        <div className="ml-cpage-form__visual">
          <img src={content.image} alt="" />
        </div>

        <div className="ml-cpage-form__panel">
          {status === 'sent' ? (
            <SuccessPanel success={content.success} onAgain={sendAnother} />
          ) : (
            <form className="ml-cform" noValidate onSubmit={onSubmit} aria-busy={sending}>
              <Honeypot />
              <div className="ml-cform__heading">
                <h2 className="ml-cform__title">{content.title}</h2>
                <p className="ml-cform__desc">{content.description}</p>
              </div>

              {groups.map((g) =>
                g.items.length > 1 ? (
                  <div key={g.items[0].name} className="ml-cform__row">
                    {g.items.map(renderField)}
                  </div>
                ) : (
                  renderField(g.items[0])
                ),
              )}

              <div className="ml-cform__actions">
                {hasErrors && (
                  <p className="ml-cform__alert" role="alert">
                    {content.errorSummary}
                  </p>
                )}
                {status === 'error' && (
                  <p className="ml-cform__alert" role="alert">
                    {content.errorMessage}
                  </p>
                )}
                <button type="submit" className="btn btn-ml ml-cform__submit" disabled={sending}>
                  {sending ? content.sendingLabel : content.submitLabel}
                </button>
              </div>

              <p className="ml-cform__consent">{content.consent}</p>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
