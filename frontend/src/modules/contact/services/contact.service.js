// Service gửi form liên hệ — nơi DUY NHẤT gọi ra ngoài. Form trang chủ và trang Liên hệ đều dùng hàm này.
//
// Hiện chưa có backend nên chỉ giả lập: chờ một chút rồi báo thành công.
// Khi có API: xoá phần giả lập và bỏ comment khối `fetch` bên dưới (sửa CONTACT_API_URL nếu cần).
// Hợp đồng giữ nguyên: thành công → trả về object; thất bại → throw Error (form sẽ hiện "Gửi chưa thành công").

const CONTACT_API_URL = '/api/contact';
const FAKE_DELAY_MS = 800;

/**
 * @param {object} payload
 * @param {'home' | 'contact-page'} payload.source  form nào gửi
 * @param {string} payload.lastName
 * @param {string} payload.firstName
 * @param {string} payload.email
 * @param {string} [payload.phone]
 * @param {string} [payload.topic]   id chủ đề (smo | academy | doi-tac | khac), chỉ trang Liên hệ có
 * @param {string} payload.message
 * @returns {Promise<{ ok: true }>}
 */
export async function submitContact(payload) {
  // --- Giả lập (xoá khi nối API) ---
  void CONTACT_API_URL;
  await new Promise((resolve) => setTimeout(resolve, FAKE_DELAY_MS));
  if (import.meta.env.DEV) console.info('[contact.service] Giả lập gửi form liên hệ:', payload);
  return { ok: true };

  // --- Khi có backend ---
  // const res = await fetch(CONTACT_API_URL, {
  //   method: 'POST',
  //   headers: { 'Content-Type': 'application/json' },
  //   body: JSON.stringify(payload),
  // });
  // if (!res.ok) throw new Error(`Gửi liên hệ thất bại (${res.status})`);
  // return res.json();
}
