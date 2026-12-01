// Danh sách đường dẫn các trang: xem, chép để dán vào ô liên kết hoặc gửi cho người khác.
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../auth.jsx';
import { ADMIN_LINK_GROUP, WEBSITE_LINK_GROUPS } from '../guide/siteLinks.js';
import { Alert } from '../ui.jsx';

const fullUrl = (path) => new URL(path, window.location.origin).href;

export default function LinksPage() {
  const { user } = useAuth();
  // Nút vừa bấm chép (để đổi chữ thành "Đã chép").
  const [copied, setCopied] = useState('');
  const [error, setError] = useState('');

  const copy = async (key, text) => {
    setError('');
    try {
      await navigator.clipboard.writeText(text);
      setCopied(key);
    } catch {
      setCopied('');
      setError(`Trình duyệt không cho chép tự động. Hãy bôi đen và chép: ${text}`);
    }
  };

  const copyButton = (key, text, label) => (
    <button type="button" className="btn btn-sm btn-outline-primary" onClick={() => copy(key, text)}>
      {copied === key ? 'Đã chép ✓' : label}
    </button>
  );

  const groups = [...WEBSITE_LINK_GROUPS, ADMIN_LINK_GROUP];

  return (
    <>
      <h1 className="h3 mb-2">Đường dẫn các trang</h1>
      <p className="text-secondary">
        Ô liên kết trong trang quản trị (menu, nút, "Đọc tiếp") nhập <strong>đường dẫn</strong>. Gửi cho người
        khác thì dùng <strong>link đầy đủ</strong>, hiện đang là <code>{window.location.origin}</code>.
      </p>
      <Alert>{error}</Alert>

      {groups.map((group) => (
        <section key={group.title} className="card mb-3">
          <div className="card-header">
            <h2 className="h6 m-0">{group.title}</h2>
            {group.hint && <small className="text-secondary">{group.hint}</small>}
          </div>
          <ul className="list-group list-group-flush">
            {group.links
              .filter((link) => !link.adminOnly || user.role === 'admin')
              .map((link) => {
                const external = /^https?:/.test(link.path);
                const key = `${group.title}|${link.path}`;
                return (
                  <li key={link.path} className="list-group-item adm-row">
                    <div className="adm-row__main">
                      <div className="fw-semibold">{link.name}</div>
                      <code>{link.path}</code>
                      {link.note && <div className="form-text">{link.note}</div>}
                    </div>
                    <div className="adm-row__actions">
                      {copyButton(`${key}|path`, link.path, external ? 'Chép link' : 'Chép đường dẫn')}
                      {!external && copyButton(`${key}|full`, fullUrl(link.path), 'Chép link đầy đủ')}
                      <a
                        className="btn btn-sm btn-outline-secondary"
                        href={link.path}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={`Mở ${link.name} ở tab mới`}
                      >
                        Mở ↗
                      </a>
                      {link.edit && (
                        <Link
                          className="btn btn-sm btn-outline-secondary"
                          to={link.edit}
                          aria-label={`Sửa nội dung: ${link.name}`}
                        >
                          Sửa
                        </Link>
                      )}
                    </div>
                  </li>
                );
              })}
          </ul>
        </section>
      ))}
    </>
  );
}
