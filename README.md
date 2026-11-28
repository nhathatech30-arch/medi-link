# MediLink SMO – Website

Website giới thiệu MediLink SMO – tổ chức hỗ trợ nghiên cứu lâm sàng độc lập về ung thư.

- `frontend/` – React 18 + Vite + Bootstrap 5.3 (SCSS). **Đang dùng.**
- `backend/` – Node.js + PostgreSQL. Chưa triển khai, xem `backend/README.md`.

Kiến trúc: **Modular Monolith**, mỗi module tổ chức theo **MVC**.

## Chạy frontend

Cần Node.js ≥ 18.

```bash
cd frontend
npm install
npm run dev      # http://localhost:5173
npm run build    # xuất bản tĩnh ra frontend/dist
```

## Cấu trúc frontend

```
frontend/src/
├─ core/                    # dùng chung cho mọi module
│  ├─ config/site.js        # menu, footer, thông tin thương hiệu
│  ├─ layout/               # MainLayout, Header, Footer
│  └─ styles/               # _tokens.scss (màu/font từ Figma), ghi đè Bootstrap, base
├─ modules/<module>/
│  ├─ models/               # M – dữ liệu (hiện tĩnh; sau thay bằng gọi API)
│  ├─ controllers/          # C – custom hooks chuẩn bị dữ liệu/hành vi cho view
│  └─ views/                # V – component React + SCSS riêng của module
└─ pages/HomePage.jsx       # ghép view các module thành trang
```

| Module | Nội dung trên trang chủ |
|---|---|
| `about` | Hero, Về chúng tôi |
| `media` | Video nổi bật dưới Hero — điền `youtubeId` hoặc `src` trong `models/media.model.js`, để `null` thì hiện khung chờ |
| `events` | "Các sự kiện về MEDI-LINK" — danh sách sự kiện trong `models/events.model.js` (`image: null` = khung chờ) |
| `pillars` | Ba trụ cột (Center · Academy · ONCOHUB) trên đường sóng |
| `network` | Mô hình Hub – Spoke |
| `contact` | Form liên hệ (validate phía client; gửi đi đang giả lập, chờ API) |

Header/Footer nằm trong `core/layout`, menu và thông tin thương hiệu trong `core/config/site.js`.

Các frame đang **ẩn** trong Figma (Tin tức, Kiến thức cơ bản, Đội ngũ chuyên gia, Dịch vụ SMO, Bệnh viện kết nối…) chưa được dựng.

Quy ước: view không chứa dữ liệu cứng; view → controller (hook) → model. Module không import lẫn nhau — `pages/` ghép chúng lại.

## Thiết kế

Figma: *OncoHub – Website (Design)*, page **Medilink**, frame **TR01 · Trang chủ** – node `281:463` (dropdown menu: `327:163`).

Tỉ lệ: trên màn ≥ 1200px trang hiển thị **85%** so với Figma (`html { font-size: 85% }` trong `core/styles/_base.scss`); mọi kích thước SCSS viết bằng `sz(<px Figma>)` nên chỉ cần đổi một chỗ đó để chỉnh tỉ lệ. Ảnh/icon đã xuất về `frontend/public/images/`.
