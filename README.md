# MediLink SMO – Website

Website giới thiệu MediLink SMO – tổ chức hỗ trợ nghiên cứu lâm sàng độc lập về ung thư, kèm trang quản trị
để tự quản lý tài khoản, nội dung, hình ảnh, sự kiện, đối tác và yêu cầu liên hệ.

- `frontend/` – React 18 + Vite + Bootstrap 5.3 (SCSS): website và trang quản trị `/quan-tri`.
- `backend/` – Node.js + Express + PostgreSQL, xem [`backend/README.md`](backend/README.md).
- `docker-compose.yml` – PostgreSQL và Mailpit cho máy phát triển.

Kiến trúc: **Modular Monolith**, mỗi module tổ chức theo **MVC**.

## Chạy trên máy

Cần Node.js ≥ 22.9 và Docker Desktop.

```bash
# 1. Cơ sở dữ liệu + hộp thư thử
docker compose up -d

# 2. Backend (cổng 4000)
cd backend
npm install
cp .env.example .env
npm run setup                                        # tạo bảng + nạp nội dung hiện có
npm run create-admin -- ban@congty.vn "Họ Tên"       # Admin đầu tiên
npm run dev

# 3. Frontend (cửa sổ khác)
cd frontend
npm install
npm run dev
```

| Địa chỉ | Nội dung |
|---|---|
| http://localhost:5173 | Website |
| http://localhost:5173/quan-tri | Trang quản trị |
| http://localhost:8025 | Mailpit: xem mọi email hệ thống gửi ra (link đặt mật khẩu, báo liên hệ) |

Lệnh `create-admin` gửi link đặt mật khẩu vào Mailpit và in link ra màn hình.

Cổng dùng: 5173, 4000, 5433 (PostgreSQL), 1025 và 8025 (Mailpit). Nếu trùng cổng, đặt `MEDILINK_DB_PORT`,
`MEDILINK_SMTP_PORT`, `MEDILINK_MAIL_UI_PORT` trước khi chạy `docker compose` và sửa `backend/.env` cho khớp.

## Hướng dẫn dùng trang quản trị

Mọi người đăng nhập đều sửa được mọi trang. Chỉ **Admin** thấy mục **Tài khoản**.

### Tài khoản

| Việc | Cách làm |
|---|---|
| Cấp tài khoản | Tài khoản → **+ Cấp tài khoản**. Người được cấp nhận email chứa link đặt mật khẩu (hạn 48 giờ) |
| Chưa nhận được link / link hết hạn | **Gửi lại link** |
| Cấp lại mật khẩu | **Cấp lại mật khẩu**: mật khẩu cũ hết hiệu lực ngay, link mới hạn 1 giờ |
| Khoá / mở khoá | Khoá là đăng xuất ngay mọi thiết bị. Không tự khoá mình, không khoá được Admin cuối cùng |
| Quên mật khẩu | Người dùng tự bấm **Quên mật khẩu?** ở trang đăng nhập |
| Đổi mật khẩu | **Tài khoản của tôi** |

Mất hết quyền Admin: chạy lại `npm run create-admin` ở backend.

### Sửa nội dung

Chọn trang trên menu → tab **Nội dung** → mở một khối → sửa → **Lưu**. Website đổi ngay khi tải lại trang.

- Chữ tô màu trong tiêu đề: gõ `**chữ cần tô**`.
- Tiêu đề trang Về MEDI-LINK có dấu `|`: điểm ngắt dòng trên điện thoại.
- **Lịch sử** giữ 50 bản gần nhất của mỗi khối, bấm **Khôi phục** để quay lại.
- Hai người sửa cùng một khối: người lưu sau được báo và phải tải bản mới nhất trước khi lưu.
- **Hub – Spoke** dùng chung cho Trang chủ và Về MEDI-LINK.
- **Liên hệ → Thông tin công ty** dùng cả cho chân trang.
- **Trang chủ → 3 trụ cột** có ô ẩn/hiện cả phần.

| Menu | Khối sửa được |
|---|---|
| Trang chủ | Banner, 3 trụ cột, Về chúng tôi, Form cuối trang, Hub – Spoke (dùng chung) |
| Về MEDI-LINK | Hero, Trích dẫn người sáng lập, Sứ mệnh – Tầm nhìn, Chuyên gia, Hub – Spoke |
| SMO | Hero, Dịch vụ (thêm, sửa, xoá, sắp xếp; số thứ tự tự đánh) |
| Đối tác | Giới thiệu, Chú giải bản đồ, Nhóm lọc, Ghi chú, Bản đồ (vị trí ghim) |
| Liên hệ | Giới thiệu, Chữ của form, Chủ đề, Thông tin công ty |

### Danh mục: Header & Footer

Menu **Danh mục → Header & Footer**, gồm hai tab:

| Tab | Khối | Sửa được |
|---|---|---|
| Header | Logo & tên thương hiệu | Logo (dùng cả ở chân trang), tên hai màu |
| Header | Menu đầu trang | Thêm, sửa, xoá, ẩn, sắp xếp danh mục và mục con; nút bên phải |
| Footer | Chân trang | Câu giới thiệu, hai cột liên kết, các tiêu đề |
| Footer | Thông tin công ty | Dùng chung với trang Liên hệ, gồm cả dòng bản quyền |

Đổi logo ngay tại ô **Đổi ảnh** của khối Logo.

- Danh mục có mục con đang hiện thì thành menu thả xuống; không có thì phải nhập liên kết.
- Liên kết trỏ tới trang đã có hoặc địa chỉ ngoài. Mục này **không tạo trang mới**.
- Tối đa 8 danh mục, mỗi danh mục 10 mục con. Nên để 4–5 danh mục cho vừa một hàng.

### Hình ảnh

Tab **Hình ảnh** của từng trang: tải lên, sửa mô tả, thay, xoá.

- Nhận JPG, PNG, WebP tối đa 8 MB; máy chủ thu nhỏ về tối đa 2400 px và đổi sang WebP.
- **Thay ảnh** đổi ở mọi nơi đang dùng ảnh đó.
- Ảnh đang được dùng thì không xoá được. Video quản lý ở mục **Video**.
- Ô chọn ảnh ghi kích thước gợi ý theo thiết kế.

### Video

Menu **Sự kiện & Video → Video**: hai khối video của website (Trang chủ, Về MEDI-LINK) và danh sách video đã tải.
Bấm **Chọn video** để tải từ máy (MP4 H.264 hoặc WebM, tối đa 100 MB), hoặc dán link YouTube. Video tải lên
được ưu tiên hơn link YouTube. Video đang được dùng thì không xoá được.

### Sự kiện

Menu **Sự kiện & Video → Sự kiện**, chọn tab Trang chủ hoặc Về MEDI-LINK: thêm, sửa, ẩn, xoá, sắp xếp bằng nút ↑ ↓. Mỗi sự kiện chọn hiện ở trang nào; thứ tự mỗi
trang tính riêng. Chưa có link thì website không hiện "Đọc tiếp". Trang không còn sự kiện nào đang hiện thì
cả khu sự kiện được ẩn.

### Đối tác và bản đồ

Đối tác → tab **Đối tác**: thêm, sửa, ẩn, sắp xếp (không xoá, chỉ ẩn). Chọn tỉnh trong 34 tỉnh, thành; tỉnh
được tô theo màu chú giải và gắn ghim ở giữa. Muốn đặt ghim hoặc nhãn chỗ khác: tab **Nội dung** →
**Bản đồ** → chọn tỉnh → bấm lên bản đồ → **Lưu**.

### Yêu cầu liên hệ

Liên hệ → tab **Yêu cầu**: lọc, tìm, ghi chú, đánh dấu đã xử lý, xoá. **Email nhận thông báo** đặt người nhận
(để trống thì gửi về email công ty). Yêu cầu luôn được lưu trước khi gửi email; thư lỗi có nhãn
**Gửi email lỗi** và nút **Gửi lại email**.

### Hướng dẫn: đường dẫn và quy định

Nhóm **Hướng dẫn** trên menu quản trị:

- **Đường dẫn các trang:** mọi trang và phần của trang, kèm nút chép đường dẫn, mở và sửa. Danh sách khai báo trong `frontend/src/admin/guide/siteLinks.js`; thêm trang mới thì bổ sung ở đó.
- **Quy định nội dung:** nội dung file `Quy-dinh-noi-dung-website-MEDILINK.xlsx` (đặt cạnh thư mục dự án), có ô tìm kiếm.

Website **không đọc trực tiếp** file Excel. Sau khi sửa và lưu file, cập nhật trang quy định:

```bash
cd frontend
npm run export-rules                       # hoặc: npm run export-rules -- "đường/dẫn.xlsx"
```

Cần Python và `openpyxl` (`pip install openpyxl`). Trong file, dòng in đậm toàn bộ được hiểu là dòng tên cột.

## Cấu trúc frontend

```
frontend/src/
├─ core/                    # dùng chung cho website
│  ├─ config/site.js        # menu, footer, thông tin thương hiệu
│  ├─ content/              # ContentProvider: lấy nội dung từ API, lỗi thì dùng mặc định
│  ├─ layout/               # MainLayout, Header, Footer
│  └─ styles/               # _tokens.scss (màu/font từ Figma), ghi đè Bootstrap, base
├─ modules/<module>/
│  ├─ models/               # M – nội dung mặc định + luật dữ liệu
│  ├─ controllers/          # C – hook ghép dữ liệu API lên nội dung mặc định
│  └─ views/                # V – component React + SCSS riêng của module
├─ pages/                   # ghép view các module thành trang
└─ admin/                   # trang quản trị /quan-tri (nạp riêng)
```

Quy ước: view không chứa dữ liệu cứng; view → controller (hook) → model. `pages/` ghép các module lại.

| Route | Trang | Figma |
|---|---|---|
| `/` | Trang chủ | TR01 · Trang chủ (281:463) |
| `/ve-medi-link` | Về MEDI-LINK | TR01.2 · Về MEDI - LINK (281:1299) |
| `/center` | Center (SMO) | TR02 · Center (281:1815) |
| `/academy` | Academy (đang ẩn khỏi menu) | TR02 · Academy (281:2099) |
| `/doi-tac` | Đối tác | TR01.4 · Đối tác (281:2645) |
| `/lien-he` | Liên hệ | Trang liên hệ (281:2372) |
| `/quan-tri` | Trang quản trị | — |

Link nội bộ trong dữ liệu viết dạng đường dẫn (`/ve-medi-link`, `/#lien-he`) và hiển thị qua
`core/ui/SmartLink.jsx`; `core/layout/ScrollManager.jsx` cuộn tới section theo `#`.

### Nội dung nằm ở đâu

Khi backend chạy, website hiện nội dung trong cơ sở dữ liệu. Backend lỗi hoặc quá 3 giây không trả lời thì
website hiện **nội dung mặc định** trong `modules/*/models` (là bản ban đầu, không gồm những gì đã sửa ở
trang quản trị).

Vẫn sửa trong mã: trang Academy, vị trí đồ hoạ và liên kết của 3 trụ cột, hình nền và biểu tượng trang
trí (SVG), tiêu đề khu sự kiện.

## Thiết kế

Figma: *OncoHub – Website (Design)*, page **Medilink**, frame **TR01 · Trang chủ** – node `281:463`
(dropdown menu: `327:163`).

Tỉ lệ: trên màn ≥ 1200px website hiển thị **85%** so với Figma (`html { font-size: 85% }` trong
`core/styles/_base.scss`); mọi kích thước SCSS viết bằng `sz(<px Figma>)`. Ảnh/icon đã xuất về
`frontend/public/images/`.

## Đưa lên máy chủ

Xem mục "Triển khai" trong [`backend/README.md`](backend/README.md). Nhớ xoá thẻ `noindex` trong
`frontend/index.html` khi website chính thức hoạt động.
