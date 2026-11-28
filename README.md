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
| `about` | Trang chủ: Hero, Về chúng tôi. Trang Về MEDI-LINK: Hero, Trích dẫn người sáng lập (`portrait` trong `models/aboutPage.model.js`), Sứ mệnh – Tầm nhìn |
| `media` | Khối media lớn: `home` (video trang chủ), `about` (ảnh banner trang Về) trong `models/media.model.js` — điền `youtubeId`, `src` hoặc `image`; để `null` thì hiện khung chờ |
| `center` | Trang Center (SMO): Hero, 12 dịch vụ SMO — danh sách dịch vụ trong `models/center.model.js` (`description` không bắt buộc) |
| `academy` | Trang Academy: Hero, "Academy đào tạo những gì?" — 4 nhóm thẻ (Mục tiêu, Đối tượng, Khung chương trình, Lộ trình) trong `models/academy.model.js` |
| `experts` | Đội ngũ chuyên gia (trang Về) — danh sách trong `models/experts.model.js` (`photo: null` = khung chờ) |
| `events` | "Các sự kiện về MEDI-LINK" — danh sách sự kiện trong `models/events.model.js` (`image: null` = khung chờ) |
| `pillars` | Ba trụ cột (Center · Academy · ONCOHUB) trên đường sóng |
| `network` | Mô hình Hub – Spoke |
| `contact` | Form liên hệ (validate phía client; gửi đi đang giả lập, chờ API) |

Hero các trang trụ cột (Center, Academy) dùng chung `core/ui/PageHero.jsx`. Header/Footer nằm trong `core/layout`, menu và thông tin thương hiệu trong `core/config/site.js`.

Trang (route trong `src/App.jsx`, ghép module trong `src/pages/`):

| Route | Trang | Figma |
|---|---|---|
| `/` | Trang chủ | TR01 · Trang chủ (281:463) |
| `/ve-medi-link` | Về MEDI-LINK | TR01.2 · Về MEDI - LINK (281:1299) |
| `/center` | Center (SMO) | TR02 · Center (281:1815) |
| `/academy` | Academy | TR02 · Academy (281:2099) |

Link nội bộ trong dữ liệu viết dạng đường dẫn (`/ve-medi-link`, `/#lien-he`) và hiển thị qua `core/ui/SmartLink.jsx`;
`core/layout/ScrollManager.jsx` cuộn tới section theo `#` hoặc lên đầu khi đổi trang. Khi đưa lên hosting,
cấu hình mọi đường dẫn trả về `index.html` (SPA fallback) để mở thẳng `/ve-medi-link` không bị 404.

Các frame đang **ẩn** trong Figma (Tin tức, Kiến thức cơ bản, Đội ngũ chuyên gia, Dịch vụ SMO, Bệnh viện kết nối…) chưa được dựng.

Quy ước: view không chứa dữ liệu cứng; view → controller (hook) → model. Module không import lẫn nhau — `pages/` ghép chúng lại.

## Thiết kế

Figma: *OncoHub – Website (Design)*, page **Medilink**, frame **TR01 · Trang chủ** – node `281:463` (dropdown menu: `327:163`).

Tỉ lệ: trên màn ≥ 1200px trang hiển thị **85%** so với Figma (`html { font-size: 85% }` trong `core/styles/_base.scss`); mọi kích thước SCSS viết bằng `sz(<px Figma>)` nên chỉ cần đổi một chỗ đó để chỉnh tỉ lệ. Ảnh/icon đã xuất về `frontend/public/images/`.
