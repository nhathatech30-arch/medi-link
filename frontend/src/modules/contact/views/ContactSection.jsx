// Figma: "Liên hệ" (205:2)
import { useContactForm } from '../controllers/useContactForm.js';
import './contact.scss';

function Field({ field, value, error, onChange }) {
  const id = `contact-${field.name}`;
  const Control = field.multiline ? 'textarea' : 'input';
  return (
    <div className={`ml-field${field.multiline ? ' ml-field--multiline' : ''}`}>
      <label htmlFor={id}>
        {field.label}
        {field.required && ' *'}
      </label>
      <Control
        id={id}
        name={field.name}
        type={field.multiline ? undefined : field.type || 'text'}
        autoComplete={field.autoComplete}
        required={field.required}
        value={value}
        onChange={onChange}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
      />
      {error && (
        <span id={`${id}-error`} className="ml-field__error">
          {error}
        </span>
      )}
    </div>
  );
}

export default function ContactSection() {
  const { section: contactSection, fields, values, errors, status, onChange, onSubmit } = useContactForm();
  const nameRow = fields.filter((f) => f.row === 'name');
  const others = fields.filter((f) => !f.row);
  const sending = status === 'sending';

  return (
    <section id="lien-he" className="ml-contact">
      <div className="ml-contact__visual" style={{ backgroundImage: `url(${contactSection.image})` }} />

      <div className="ml-contact__body">
        <h2 className="ml-contact__title">{contactSection.title}</h2>
        <p className="ml-contact__subtitle">{contactSection.subtitle}</p>

        <form className="ml-contact__form" noValidate onSubmit={onSubmit}>
          <div className="ml-contact__row">
            {nameRow.map((f) => (
              <Field key={f.name} field={f} value={values[f.name]} error={errors[f.name]} onChange={onChange} />
            ))}
          </div>
          {others.map((f) => (
            <Field key={f.name} field={f} value={values[f.name]} error={errors[f.name]} onChange={onChange} />
          ))}

          <p className="ml-contact__hint">{contactSection.hint}</p>

          <button type="submit" className="btn btn-ml w-100" disabled={sending}>
            {sending ? 'Đang gửi…' : contactSection.submitLabel}
          </button>

          <p className="ml-contact__status" role="status" aria-live="polite">
            {status === 'sent' && 'Cảm ơn bạn! MEDI-LINK đã nhận được thông tin và sẽ liên hệ lại sớm.'}
            {status === 'error' && 'Gửi chưa thành công, vui lòng thử lại.'}
          </p>
        </form>
      </div>
    </section>
  );
}
