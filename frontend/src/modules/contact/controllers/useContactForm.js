// C – trạng thái + hành vi dùng chung của form liên hệ (trang chủ và trang Liên hệ).
// - Bấm gửi: kiểm tra toàn bộ, đưa con trỏ tới ô lỗi đầu tiên.
// - Sau lần bấm gửi đầu tiên: kiểm tra lại từng ô khi người dùng rời ô / sửa ô đang lỗi.
import { useCallback, useState } from 'react';
import { HONEYPOT_NAME } from '@core/ui/Honeypot.jsx';
import { validateContact, validateField, cleanContactValues } from '../models/contact.validation.js';
import { submitContact } from '../services/contact.service.js';

const emptyValuesOf = (fields) => Object.fromEntries(fields.map((f) => [f.name, '']));

// `idPrefix`: tiền tố id của ô nhập (để focus ô lỗi). `source`: gửi kèm để backend biết form nào.
export function useContactForm({ fields, idPrefix, source, initialValues }) {
  const [values, setValues] = useState(() => ({ ...emptyValuesOf(fields), ...initialValues }));
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [status, setStatus] = useState('idle'); // idle | sending | sent | error

  const checkField = useCallback(
    (name, value) => {
      const field = fields.find((f) => f.name === name);
      if (!field) return;
      setErrors((prev) => ({ ...prev, [name]: validateField(field, value) }));
    },
    [fields],
  );

  const setValue = useCallback(
    (name, value) => {
      setValues((prev) => ({ ...prev, [name]: value }));
      if (submitted || errors[name]) checkField(name, value);
      setStatus((s) => (s === 'error' || s === 'sent' ? 'idle' : s));
    },
    [submitted, errors, checkField],
  );

  const onChange = (e) => setValue(e.target.name, e.target.value);
  const onBlur = (e) => {
    if (submitted) checkField(e.target.name, e.target.value);
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    if (status === 'sending') return;
    setSubmitted(true);
    const found = validateContact(fields, values);
    setErrors(found);
    const firstError = fields.find((f) => found[f.name]);
    if (firstError) {
      document.getElementById(`${idPrefix}-${firstError.name}`)?.focus();
      return;
    }
    const website = e.target.elements.namedItem(HONEYPOT_NAME)?.value ?? '';
    setStatus('sending');
    try {
      await submitContact({ source, ...cleanContactValues(values), website });
      setValues({ ...emptyValuesOf(fields), ...initialValues });
      setSubmitted(false);
      setStatus('sent');
    } catch {
      setStatus('error');
    }
  };

  // Đưa form về trạng thái ban đầu (ví dụ nút "Gửi yêu cầu khác"); `keep` = giá trị muốn điền sẵn.
  const reset = (keep = {}) => {
    setValues({ ...emptyValuesOf(fields), ...keep });
    setErrors({});
    setSubmitted(false);
    setStatus('idle');
  };

  return { values, errors, status, setValue, onChange, onBlur, onSubmit, reset };
}
