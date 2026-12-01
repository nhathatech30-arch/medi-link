// Service gửi form liên hệ. Form trang chủ và trang Liên hệ đều dùng hàm này.
// Thành công → trả về object; thất bại → throw Error (form sẽ hiện "Gửi chưa thành công").

const CONTACT_API_URL = '/api/contact';
const TIMEOUT_MS = 15000;

/**
 * @param {object} payload
 * @param {'home' | 'contact-page'} payload.source  form nào gửi
 * @param {string} payload.lastName
 * @param {string} payload.firstName
 * @param {string} payload.email
 * @param {string} [payload.phone]
 * @param {string} [payload.topic]   id chủ đề, chỉ trang Liên hệ có
 * @param {string} payload.message
 * @param {string} [payload.website] ô bẫy bot, người thật để trống
 * @returns {Promise<{ ok: true }>}
 */
export async function submitContact(payload) {
  const res = await fetch(CONTACT_API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!res.ok) throw new Error(`Gửi liên hệ thất bại (${res.status})`);
  const data = await res.json();
  // Hosting tĩnh chưa nối backend có thể trả trang HTML với mã 200: không được coi là đã gửi.
  if (data?.ok !== true) throw new Error('Gửi liên hệ thất bại (phản hồi không hợp lệ)');
  return data;
}
