import { useRef, useState } from 'react';
import { Alert, Field, TextInput } from '../ui.jsx';
import { KINDS, checkFile, uploadFile } from './upload.js';

export default function UploadForm({ page, hint, onUploaded, kind = 'image' }) {
  const rules = KINDS[kind];
  const video = kind === 'video';
  const [file, setFile] = useState(null);
  const [alt, setAlt] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const input = useRef(null);

  const submit = async (e) => {
    e.preventDefault();
    // Form này có thể nằm trong hộp thoại của một form khác.
    e.stopPropagation();
    const problem = checkFile(file, kind);
    if (problem) return setError(problem);
    setBusy(true);
    setError('');
    try {
      const { media } = await uploadFile({ file, page, alt, kind });
      setFile(null);
      setAlt('');
      input.current.value = '';
      onUploaded(media);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
    return undefined;
  };

  return (
    <form className="adm-upload" onSubmit={submit} noValidate>
      <Alert>{error}</Alert>
      <div className="row g-3 align-items-start">
        <div className="col-md-5">
          <Field label={video ? 'Video mới' : 'Ảnh mới'} hint={`${rules.hint} ${hint ?? ''}`} className="">
            {({ invalid, ...a11y }) => (
              <input
                {...a11y}
                ref={input}
                type="file"
                accept={rules.accept}
                className={`form-control${invalid}`}
                onChange={(e) => {
                  const chosen = e.target.files[0] ?? null;
                  setFile(chosen);
                  setError(chosen ? checkFile(chosen, kind) : '');
                }}
              />
            )}
          </Field>
        </div>
        <div className="col-md-5">
          <TextInput
            label={video ? 'Tên video' : 'Mô tả ảnh (alt)'}
            hint={video ? 'Để dễ tìm lại trong thư viện.' : 'Mô tả ngắn cho người dùng trình đọc màn hình.'}
            value={alt}
            onChange={setAlt}
            maxLength={300}
            className=""
          />
        </div>
        <div className="col-md-2">
          <button type="submit" className="btn btn-primary w-100 adm-upload__button" disabled={busy}>
            {busy ? 'Đang tải…' : 'Tải lên'}
          </button>
        </div>
      </div>
    </form>
  );
}
