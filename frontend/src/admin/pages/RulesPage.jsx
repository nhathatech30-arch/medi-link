// Quy định nội dung website. Dữ liệu lấy từ file Excel qua `npm run export-rules`
// (scripts/export-rules.py) — không sửa tay guide/contentRules.json.
import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import rules from '../guide/contentRules.json';

// Bỏ dấu để gõ không dấu vẫn tìm được.
const plain = (text) =>
  text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/đ/gi, 'd')
    .toLowerCase();

const slug = (text) => plain(text).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const LEVELS = { 'Bắt buộc': 'adm-level--must', 'Khuyến nghị': 'adm-level--should' };
const CHECK_COLUMN = 'Đã kiểm';

function Table({ block, rows, caption }) {
  return (
    <div className="adm-rules table-responsive mb-3">
      <table className="table table-sm table-bordered table-hover align-top">
        <caption className="visually-hidden">{caption}</caption>
        <thead>
          <tr>
            {block.headers.map((header, i) => (
              <th key={header} scope="col">
                {/* Bề rộng tối thiểu theo cột trong Excel. */}
                <div style={{ minWidth: `${Math.min(block.widths[i], 40) * 0.4}rem` }}>{header}</div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.join('|')}>
              {row.map((value, i) => (
                <td key={block.headers[i]}>
                  {block.headers[i] === CHECK_COLUMN ? (
                    <input type="checkbox" className="form-check-input" aria-label={`Đã kiểm: ${row[1]}`} />
                  ) : LEVELS[value] ? (
                    <span className={`adm-level ${LEVELS[value]}`}>{value}</span>
                  ) : (
                    value
                  )}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function RulesPage() {
  const [params, setParams] = useSearchParams();
  const [query, setQuery] = useState('');
  const sheet = rules.sheets.find((s) => slug(s.name) === params.get('muc')) ?? rules.sheets[0];

  const words = plain(query.trim());
  const blocks = sheet.blocks.map((block) => {
    if (block.type !== 'table' || !words) return { block, rows: block.rows };
    return { block, rows: block.rows.filter((row) => plain(row.join(' ')).includes(words)) };
  });
  const found = blocks.reduce((sum, { rows }) => sum + (rows?.length ?? 0), 0);
  const hasCheck = sheet.blocks.some((b) => b.headers?.includes(CHECK_COLUMN));

  return (
    <>
      <h1 className="h3 mb-2">Quy định nội dung</h1>
      <p className="text-secondary">
        Kích thước ảnh, giới hạn chữ, tệp tải lên và các ràng buộc khi đăng nội dung. Lấy từ tệp{' '}
        <code>{rules.source}</code>.
      </p>

      <ul className="nav nav-pills mb-3 gap-1" role="tablist">
        {rules.sheets.map((s) => (
          <li key={s.name} className="nav-item" role="presentation">
            <button
              type="button"
              role="tab"
              aria-selected={s === sheet}
              className={`nav-link py-1 px-2${s === sheet ? ' active' : ''}`}
              onClick={() => setParams({ muc: slug(s.name) })}
            >
              {s.name}
            </button>
          </li>
        ))}
      </ul>

      <section className="card card-body" role="tabpanel" aria-label={sheet.name}>
        <h2 className="h5">{sheet.title}</h2>
        <input
          type="search"
          className="form-control mb-3"
          placeholder="Tìm trong mục này (gõ không dấu cũng được)"
          aria-label="Tìm trong mục này"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        {words && (
          <p className="text-secondary" role="status">
            {found ? `${found} dòng khớp.` : 'Không có dòng nào khớp trong mục này.'}
          </p>
        )}
        {hasCheck && <p className="form-text">Dấu tích chỉ để bạn rà soát, không được lưu lại.</p>}
        {blocks.map(({ block, rows }) => {
          if (block.type === 'text') return <p key={block.text}>{block.text}</p>;
          if (!rows.length) return null;
          const key = `${sheet.name}|${block.headers.join('|')}`;
          return <Table key={key} block={block} rows={rows} caption={sheet.title} />;
        })}
      </section>
    </>
  );
}
