// Figma: "Liên hệ" (205:2) – form liên hệ ở cuối trang chủ.
import { contactSection, contactFields } from '../models/contact.model.js';
import { useContactForm } from '../controllers/useContactForm.js';
import './contact.scss';

function Field({ field, value, error, onChange, onBlur }) {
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
        inputMode={field.type === 'tel' ? 'tel' : undefined}
        autoComplete={field.autoComplete}
        required={field.required}
        value={value}
        onChange={onChange}
        onBlur={onBlur}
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
  const { values, errors, status, onChange, onBlur, onSubmit } = useContactForm({
    fields: contactFields,
    idPrefix: 'contact',
    source: 'home',
  });
  const nameRow = contactFields.filter((f) => f.row === 'name');
  const others = contactFields.filter((f) => !f.row);
  const sending = status === 'sending';
  const fieldProps = (f) => ({ field: f, value: values[f.name], error: errors[f.name], onChange, onBlur });

  return (
    <section id="lien-he" className="ml-contact">
      <div className="ml-contact__visual" style={{ backgroundImage: `url(${contactSection.image})` }} />

      <div className="ml-contact__body">
        <h2 className="ml-contact__title">{contactSection.title}</h2>
        <p className="ml-contact__subtitle">{contactSection.subtitle}</p>

        <form className="ml-contact__form" noValidate onSubmit={onSubmit}>
          <div className="ml-contact__row">
            {nameRow.map((f) => (
              <Field key={f.name} {...fieldProps(f)} />
            ))}
          </div>
          {others.map((f) => (
            <Field key={f.name} {...fieldProps(f)} />
          ))}

          <p className="ml-contact__hint">{contactSection.hint}</p>

          <button type="submit" className="btn btn-ml w-100" disabled={sending}>
            {sending ? contactSection.sendingLabel : contactSection.submitLabel}
          </button>

          <p className="ml-contact__status" role="status" aria-live="polite">
            {status === 'sent' && contactSection.successMessage}
            {status === 'error' && contactSection.errorMessage}
          </p>
        </form>
      </div>
    </section>
  );
}
