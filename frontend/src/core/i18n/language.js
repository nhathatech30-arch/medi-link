// Chuyển Việt ⇄ Anh bằng Google Website Translator: dịch ngay trên trình duyệt người xem,
// không cần khoá API, không lưu bản dịch vào database. Nội dung sửa ở trang quản trị cũng được dịch theo.
// Chỉ nạp script của Google khi người xem chọn tiếng Anh (khách dùng tiếng Việt không tải gì thêm).
//
// Lựa chọn được nhớ trong cookie `googtrans` ("/vi/en") — chính cookie mà Google Translator đọc để tự dịch.

const COOKIE = 'googtrans';
const TO_ENGLISH = '/vi/en';
const YEAR_SECONDS = 365 * 24 * 60 * 60;
const SCRIPT = 'https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit';
const ANCHOR_ID = 'ml-translate-anchor';

export function currentLanguage() {
  return /(?:^|;\s*)googtrans=\/vi\/en(?:;|$)/.test(document.cookie) ? 'en' : 'vi';
}

function writeCookie(value, maxAge, domain) {
  document.cookie = `${COOKIE}=${value}; path=/; max-age=${maxAge}; SameSite=Lax${domain ? `; domain=${domain}` : ''}`;
}

// Google có thể ghi cookie này cả ở tên miền cha (.medilinkvn.com), nên xoá ở mọi cấp.
export function clearLanguage() {
  writeCookie('', 0);
  const parts = location.hostname.split('.');
  const isName = parts.length > 1 && !/^\d+$/.test(parts[parts.length - 1]);
  if (!isName) return;
  for (let i = 0; i < parts.length - 1; i += 1) {
    const domain = parts.slice(i).join('.');
    writeCookie('', 0, domain);
    writeCookie('', 0, `.${domain}`);
  }
}

// Đổi ngôn ngữ rồi tải lại trang: trang dựng lại từ đầu bằng chữ gốc (tiếng Việt), nếu là tiếng Anh thì Google dịch lại.
export function chooseLanguage(lang) {
  if (lang === currentLanguage()) return;
  if (lang === 'en') writeCookie(TO_ENGLISH, YEAR_SECONDS);
  else clearLanguage();
  location.reload();
}

// Link dạng /?lang=en hoặc /?lang=vi (để gửi cho người khác): áp dụng rồi bỏ tham số khỏi địa chỉ.
// Trả về true nếu đang tải lại trang.
export function applyLanguageParam() {
  const url = new URL(location.href);
  const wanted = url.searchParams.get('lang');
  if (wanted !== 'en' && wanted !== 'vi') return false;
  url.searchParams.delete('lang');
  history.replaceState(null, '', `${url.pathname}${url.search}${url.hash}`);
  if (wanted === currentLanguage()) return false;
  chooseLanguage(wanted);
  return true;
}

// Google bọc từng đoạn chữ trong thẻ <font>, làm React gỡ / chèn nút DOM bị sai chỗ và báo lỗi
// (https://github.com/facebook/react/issues/11538). Bỏ qua thao tác trên nút đã bị Google đổi chỗ.
let patched = false;
export function tolerateTranslatedDom() {
  if (patched) return;
  patched = true;
  const removeChild = Node.prototype.removeChild;
  Node.prototype.removeChild = function guardedRemoveChild(child) {
    if (child.parentNode !== this) return child;
    return removeChild.call(this, child);
  };
  const insertBefore = Node.prototype.insertBefore;
  Node.prototype.insertBefore = function guardedInsertBefore(node, reference) {
    if (reference && reference.parentNode !== this) return node;
    return insertBefore.call(this, node, reference);
  };
}

let loading;
// Nạp Google Translator. Lỗi (mạng chặn, offline…) thì promise bị từ chối để giao diện quay về tiếng Việt.
export function loadTranslator() {
  loading ??= new Promise((resolve, reject) => {
    window.googleTranslateElementInit = () => {
      try {
        // eslint-disable-next-line no-new
        new window.google.translate.TranslateElement(
          { pageLanguage: 'vi', includedLanguages: 'en', autoDisplay: false },
          ANCHOR_ID,
        );
        resolve();
      } catch (err) {
        reject(err);
      }
    };
    const anchor = document.createElement('div');
    anchor.id = ANCHOR_ID;
    anchor.className = 'ml-translate-anchor';
    anchor.setAttribute('translate', 'no');
    document.body.append(anchor);

    const script = document.createElement('script');
    script.src = SCRIPT;
    script.async = true;
    script.onerror = () => reject(new Error('Không tải được bộ dịch của Google.'));
    document.head.append(script);
  });
  return loading;
}
