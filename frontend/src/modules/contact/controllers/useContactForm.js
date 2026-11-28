// C – trạng thái + hành vi của form liên hệ.
import { useState } from 'react';
import { contactSection, contactFields, validateContact, submitContact } from '../models/contact.model.js';

const emptyValues = Object.fromEntries(contactFields.map((f) => [f.name, '']));

export function useContactForm() {
  const [values, setValues] = useState(emptyValues);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState('idle'); // idle | sending | sent | error

  const onChange = (e) => {
    const { name, value } = e.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: undefined }));
    if (status === 'sent' || status === 'error') setStatus('idle');
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    const found = validateContact(values);
    setErrors(found);
    if (Object.keys(found).length) {
      document.getElementById(`contact-${Object.keys(found)[0]}`)?.focus();
      return;
    }
    setStatus('sending');
    try {
      await submitContact(values);
      setValues(emptyValues);
      setStatus('sent');
    } catch {
      setStatus('error');
    }
  };

  return { section: contactSection, fields: contactFields, values, errors, status, onChange, onSubmit };
}
