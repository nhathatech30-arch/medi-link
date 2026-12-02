// Nút chuyển ngôn ngữ VI | EN. Dùng hook useSiteLanguage() một lần (ở Header) rồi truyền `lang` cho nút.
import { useEffect, useState } from 'react';
import {
  applyLanguageParam,
  chooseLanguage,
  clearLanguage,
  currentLanguage,
  loadTranslator,
  tolerateTranslatedDom,
} from './language.js';
import './language.scss';

// Ngôn ngữ đang chọn; nếu là tiếng Anh thì nạp bộ dịch của Google.
export function useSiteLanguage() {
  const [lang, setLang] = useState(currentLanguage);

  useEffect(() => {
    if (applyLanguageParam()) return undefined; // đang tải lại trang
    if (currentLanguage() !== 'en') return undefined;

    document.documentElement.lang = 'en';
    tolerateTranslatedDom();
    let active = true;
    loadTranslator().catch(() => {
      // Không dịch được (mạng chặn Google…): quay về tiếng Việt, không để nút báo sai.
      if (!active) return;
      clearLanguage();
      document.documentElement.lang = 'vi';
      setLang('vi');
    });
    return () => {
      active = false;
    };
  }, []);

  return lang;
}

// translate="no": chữ VI / EN không bị dịch.
export default function LanguageSwitch({ lang }) {
  const option = (value, label, title) => (
    <button
      type="button"
      className={`ml-lang__option${lang === value ? ' is-active' : ''}`}
      lang={value}
      title={title}
      aria-label={title}
      aria-pressed={lang === value}
      onClick={() => chooseLanguage(value)}
    >
      {label}
    </button>
  );

  return (
    <div className="ml-lang__group" role="group" aria-label="Ngôn ngữ / Language" translate="no">
      {option('vi', 'VI', 'Tiếng Việt')}
      {option('en', 'EN', 'English')}
    </div>
  );
}
