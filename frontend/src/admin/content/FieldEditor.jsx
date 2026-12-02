// Vẽ ô nhập theo khai báo trường do máy chủ gửi (backend/src/modules/content/services/fields.js).
import { useState } from 'react';
import { LINK_LIST_ID } from '../linkSuggestions.js';
import ImageField from '../media/ImageField.jsx';
import StyleField from './StyleField.jsx';
import VideoField from '../media/VideoField.jsx';
import { Check, Field, MoveButtons, Select, TextInput, moveItem, useConfirm, LINE_BREAK_HINT } from '../ui.jsx';

const newId = () => `i-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

function blankValue(def) {
  if (def.type === 'bool') return false;
  if (def.type === 'image' || def.type === 'video') return null;
  if (def.type === 'number') return def.min ?? 0;
  if (def.type === 'select') return def.options[0].value;
  if (def.type === 'color') return def.required ? '#164e70' : '';
  if (def.type === 'style') return { size: '', color: '' };
  if (def.type === 'strings' || def.type === 'list') return [];
  if (def.type === 'group') return blankItem(def.fields);
  return '';
}
const blankItem = (fields) => Object.fromEntries(Object.entries(fields).map(([k, d]) => [k, blankValue(d)]));

function RichPreview({ value }) {
  const parts = String(value)
    .replaceAll('|', '')
    .split(/\*\*(.+?)\*\*/);
  return (
    <div className="adm-rich" aria-hidden="true">
      {parts.map((text, i) => (
        <span key={i} className={i % 2 ? 'adm-rich__accent' : undefined}>
          {text}
        </span>
      ))}
    </div>
  );
}

function Strings({ def, value, onChange, error, errors, path }) {
  return (
    <div className="mb-3">
      <div className="form-label fw-semibold">{def.label}</div>
      {value.map((line, i) => (
        <div key={i} className="mb-2">
          <div className="d-flex gap-2">
            <input
              className={`form-control${errors[`${path}.${i}`] ? ' is-invalid' : ''}`}
              aria-label={`${def.label} ${i + 1}`}
              value={line}
              maxLength={def.max}
              onChange={(e) => onChange(value.map((v, j) => (j === i ? e.target.value : v)))}
            />
            <MoveButtons index={i} count={value.length} onMove={(a, b) => onChange(moveItem(value, a, b))} />
            <button
              type="button"
              className="btn btn-sm btn-outline-danger"
              aria-label={`Xoá dòng ${i + 1}`}
              onClick={() => onChange(value.filter((_, j) => j !== i))}
            >
              ×
            </button>
          </div>
          {errors[`${path}.${i}`] && <div className="invalid-feedback d-block">{errors[`${path}.${i}`]}</div>}
        </div>
      ))}
      <button
        type="button"
        className="btn btn-sm btn-outline-primary"
        disabled={value.length >= def.maxItems}
        onClick={() => onChange([...value, ''])}
      >
        + Thêm dòng
      </button>
      {error && <div className="invalid-feedback d-block">{error}</div>}
    </div>
  );
}

function List({ def, value, onChange, error, errors, path, context }) {
  const [open, setOpen] = useState(() => new Set());
  const confirm = useConfirm();
  const toggle = (id) =>
    setOpen((current) => {
      const next = new Set(current);
      if (!next.delete(id)) next.add(id);
      return next;
    });

  const add = () => {
    const item = { id: newId(), ...blankItem(def.fields) };
    onChange([...value, item]);
    toggle(item.id);
  };

  const remove = async (item, name) => {
    const ok = await confirm({
      title: 'Xoá mục',
      text: `Xoá "${name}"? Thay đổi chỉ có hiệu lực sau khi bấm "Lưu".`,
      action: 'Xoá',
      danger: true,
    });
    if (ok) onChange(value.filter((v) => v.id !== item.id));
  };

  return (
    <div className="mb-3">
      <div className="form-label fw-semibold">{def.label}</div>
      {value.map((item, i) => {
        const name = String(item[def.titleKey] || `Mục ${i + 1}`);
        const prefix = `${path}.${i}`;
        const invalid = Object.keys(errors).some((key) => key.startsWith(`${prefix}.`));
        const expanded = open.has(item.id) || invalid;
        return (
          <div key={item.id} className={`adm-item${invalid ? ' is-invalid' : ''}`}>
            <div className="adm-item__head">
              <button type="button" className="adm-item__toggle" aria-expanded={expanded} onClick={() => toggle(item.id)}>
                <span aria-hidden="true">{expanded ? '▾' : '▸'}</span>
                <span className="adm-item__name">{name}</span>
                {context.showIds && <code>{item.id}</code>}
                {item.hidden === true && <span className="badge text-bg-secondary">Đang ẩn</span>}
              </button>
              {!def.fixed && (
                <span className="d-flex gap-2">
                  <MoveButtons index={i} count={value.length} onMove={(a, b) => onChange(moveItem(value, a, b))} />
                  <button type="button" className="btn btn-sm btn-outline-danger" onClick={() => remove(item, name)}>
                    Xoá
                  </button>
                </span>
              )}
            </div>
            {expanded && (
              <div className="adm-item__body">
                <Fields
                  fields={def.fields}
                  value={item}
                  onChange={(next) => onChange(value.map((v) => (v.id === item.id ? next : v)))}
                  errors={errors}
                  path={prefix}
                  context={context}
                />
              </div>
            )}
          </div>
        );
      })}
      {value.length === 0 && <p className="text-secondary small">Chưa có mục nào.</p>}
      {!def.fixed && (
        <button type="button" className="btn btn-sm btn-outline-primary" disabled={value.length >= def.maxItems} onClick={add}>
          + Thêm mục
        </button>
      )}
      {error && <div className="invalid-feedback d-block">{error}</div>}
    </div>
  );
}

function OneField({ def, value, onChange, errors, path, context }) {
  const error = errors[path];
  const hint = def.type === 'textarea' ? [def.hint, LINE_BREAK_HINT].filter(Boolean).join(' ') : def.hint;
  const common = { label: def.label, hint, error };

  switch (def.type) {
    case 'style':
      return <StyleField def={def} value={value} onChange={onChange} />;
    case 'bool':
      return <Check label={def.label} checked={Boolean(value)} onChange={onChange} />;
    case 'select':
      return <Select {...common} options={def.options} value={value} onChange={onChange} />;
    case 'image':
      return (
        <ImageField
          {...common}
          required={def.required}
          page={context.page}
          value={value}
          media={context.media[value] ?? null}
          onChange={(id, media) => {
            if (media) context.addMedia(media);
            onChange(id);
          }}
        />
      );
    case 'video':
      return (
        <VideoField
          {...common}
          page={context.page}
          value={value ?? null}
          media={context.media[value] ?? null}
          onChange={(id, media) => {
            if (media) context.addMedia(media);
            onChange(id);
          }}
        />
      );
    case 'strings':
      return <Strings def={def} value={value ?? []} onChange={onChange} errors={errors} path={path} error={error} />;
    case 'group':
      return (
        <fieldset className="adm-group">
          <legend>{def.label}</legend>
          <Fields fields={def.fields} value={value ?? {}} onChange={onChange} errors={errors} path={path} context={context} />
        </fieldset>
      );
    case 'list':
      return (
        <List def={def} value={value ?? []} onChange={onChange} errors={errors} path={path} error={error} context={context} />
      );
    case 'number':
      return (
        <TextInput
          {...common}
          type="number"
          min={def.min}
          max={def.max}
          step="any"
          value={value}
          onChange={(v) => onChange(v === '' ? '' : Number(v))}
        />
      );
    case 'color':
      return (
        <Field {...common} required={def.required}>
          {({ invalid, ...a11y }) => (
            <div className="d-flex gap-2">
              <input
                type="color"
                className="form-control form-control-color"
                aria-label={`${def.label}: bảng màu`}
                value={value || '#164e70'}
                onChange={(e) => onChange(e.target.value)}
              />
              <input
                {...a11y}
                className={`form-control${invalid}`}
                value={value ?? ''}
                maxLength={7}
                placeholder="#rrggbb"
                onChange={(e) => onChange(e.target.value)}
              />
            </div>
          )}
        </Field>
      );
    default:
      return (
        <>
          <TextInput
            {...common}
            required={def.required}
            multiline={def.type === 'textarea'}
            list={def.type === 'link' ? LINK_LIST_ID : undefined}
            maxLength={def.max}
            value={value ?? ''}
            onChange={onChange}
          />
          {def.type === 'rich' && <RichPreview value={value ?? ''} />}
        </>
      );
  }
}

export default function Fields({ fields, value, onChange, errors, path = '', context }) {
  return Object.entries(fields).map(([key, def]) => (
    <OneField
      key={key}
      def={def}
      value={value[key]}
      onChange={(next) => onChange({ ...value, [key]: next })}
      errors={errors}
      path={path ? `${path}.${key}` : key}
      context={context}
    />
  ));
}
