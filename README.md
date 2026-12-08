# MediLink SMO – Website

Website giới thiệu MediLink SMO – tổ chức hỗ trợ nghiên cứu lâm sàng độc lập về ung thư, kèm trang quản trị
để tự quản lý tài khoản, nội dung, hình ảnh, sự kiện, đối tác và yêu cầu liên hệ.

- `frontend/` – React 18 + Vite + Bootstrap 5.3 (SCSS): website và trang quản trị `/quan-tri`.
- `backend/` – Node.js + Express + PostgreSQL, xem [`backend/README.md`](backend/README.md).
- `docker-compose.yml` – PostgreSQL và Mailpit cho máy phát triển.

Kiến trúc: **Modular Monolith**, mỗi module tổ chức theo **MVC**.

**Mục lục:** [Nội dung website](#nội-dung-website) · [Ngôn ngữ và công nghệ](#ngôn-ngữ-và-công-nghệ) ·
[Chạy trên máy](#chạy-trên-máy) · [Cấu hình](#cấu-hình) ·
[Trang quản trị](#hướng-dẫn-dùng-trang-quản-trị) · [Cấu trúc frontend](#cấu-trúc-frontend) ·
[Thiết kế](#thiết-kế) · [Đưa lên máy chủ](#đưa-lên-máy-chủ)

## Nội dung website

Website dùng **tiếng Việt** (một ngôn ngữ, chưa có chuyển đổi ngôn ngữ). Đầu trang gồm logo, menu
(Trang chủ, Các trụ cột, Đối tác, Về MEDI-LINK) và nút **Liên hệ hợp tác**; chân trang gồm giới thiệu, liên kết
điều hướng, pháp lý và thông tin công ty. Các phần liệt kê theo thứ tự hiển thị.

| Trang | Đường dẫn | Các phần |
|---|---|---|
| Trang chủ | `/` | Banner, Video, Sự kiện, Về chúng tôi, Ba trụ cột (mặc định đang ẩn), Mô hình Hub – Spoke, Form liên hệ |
| Về MEDI-LINK | `/ve-medi-link` | Hero, Trích dẫn người sáng lập, Sứ mệnh – Tầm nhìn, Ảnh/video banner, Đội ngũ chuyên gia, Hub – Spoke, Sự kiện |
| Center (SMO) | `/center` | Hero, 12 nhóm dịch vụ SMO (nút "Yêu cầu báo giá" đang ẩn) |
| Academy | `/academy` | Hero, nội dung đào tạo CRC: mục tiêu, đối tượng, khung chương trình, lộ trình (đang ẩn khỏi menu) |
| Đối tác | `/doi-tac` | Giới thiệu, bản đồ Việt Nam kèm chú giải, danh sách đối tác có bộ lọc |
| Liên hệ | `/lien-he` | Giới thiệu, form gửi yêu cầu (chủ đề: Dịch vụ SMO, Academy, Hợp tác đối tác, Khác), thông tin công ty |
| Quản trị | `/quan-tri` | Cần đăng nhập |

Mục **Community** trên menu mở website riêng https://oncohub.medilinkvn.com/.

**Nội dung mặc định còn là chữ hoặc ảnh tạm** (cần thay bằng thông tin thật, qua trang quản trị hoặc trong mã):
tên và chức danh một số chuyên gia, các sự kiện mẫu, ảnh người sáng lập, liên kết "Tin tức và Tài liệu" và
"Chính sách bảo mật và điều khoản" (đang trỏ `#`).

## Ngôn ngữ và công nghệ

**Ngôn ngữ lập trình:** JavaScript (ES Modules) và JSX cho cả frontend lẫn backend; SCSS cho giao diện; SQL cho
cơ sở dữ liệu; HTML; Python (chỉ dùng cho script xuất quy định nội dung từ Excel); YAML (Docker Compose).

| Phần | Công nghệ | Phiên bản | Dùng để |
|---|---|---|---|
| Frontend | React, React DOM | 18.3.1 | Dựng giao diện |
| | React Router | 6.28.0 | Điều hướng giữa các trang |
| | Bootstrap (SCSS) | 5.3.3 | Lưới và thành phần giao diện |
| | Sass | 1.80.6 | Biên dịch SCSS |
| | Vite, plugin React | 5.4.11, 4.3.4 | Máy chủ phát triển và đóng gói |
| | Google Fonts: Be Vietnam Pro | — | Phông chữ |
| Backend | Node.js | ≥ 22.9 | Môi trường chạy |
| | Express | 5.3.0 | API |
| | node-postgres (`pg`) | 8.23.1 | Truy vấn PostgreSQL bằng SQL, không dùng ORM |
| | Zod | 4.6.7 | Kiểm tra dữ liệu |
| | Helmet, express-rate-limit | 8.3.0, 8.7.5 | Header bảo mật, giới hạn số lần gọi |
| | Multer, Sharp | 2.5.0, 0.35.6 | Nhận tệp tải lên, xử lý ảnh |
| | Nodemailer | 10.6.1 | Gửi email |
| | scrypt (có sẵn trong Node.js) | — | Băm mật khẩu |
| Cơ sở dữ liệu | PostgreSQL | 17 | Lưu dữ liệu |
| Phát triển và kiểm thử | Docker Compose, Mailpit | — | Chạy PostgreSQL và hộp thư thử |
| | `node:test`, Supertest | —, 7.3.2 | Kiểm thử backend |

Dữ liệu trong PostgreSQL: tài khoản và phiên đăng nhập (`users`, `sessions`, `password_tokens`), nội dung và lịch
sử (`content_blocks`, `content_revisions`), ảnh và video (`media`), sự kiện (`events`, `event_placements`), đối tác
(`partners`), liên hệ và cài đặt (`contact_requests`, `settings`).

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

## Cấu hình

### Tệp cấu hình

| Tệp | Nội dung |
|---|---|
| `backend/.env` (chép từ `.env.example`) | Biến môi trường của backend. Không đưa lên git |
| `backend/src/core/config.js` | Đọc biến môi trường, giá trị mặc định, thời hạn phiên và link, giới hạn số lần gọi |
| `docker-compose.yml` | PostgreSQL và Mailpit, chỉ mở cổng trên `127.0.0.1` |
| `frontend/vite.config.js` | Chuyển `/api`, `/uploads` sang backend cổng 4000; bí danh `@core`, `@modules` |
| `frontend/index.html` | Ngôn ngữ, mô tả trang, favicon, phông chữ, thẻ `noindex` |
| `frontend/src/core/config/site.js` | Menu, chân trang, thương hiệu và thông tin công ty mặc định |
| `frontend/src/core/styles/_tokens.scss` | Màu, phông chữ, kích thước dùng chung |

### Biến môi trường của backend

| Biến | Mặc định | Ý nghĩa |
|---|---|---|
| `NODE_ENV` | `development` | Đặt `production` khi chạy thật |
| `PORT` | `4000` | Cổng của API |
| `DATABASE_URL` | PostgreSQL trên máy, cổng 5433 | Địa chỉ cơ sở dữ liệu (bắt buộc ở production) |
| `APP_URL` | `http://localhost:5173` | Địa chỉ website, dùng cho link trong email và kiểm tra Origin (bắt buộc ở production) |
| `ALLOWED_ORIGINS` | trống | Địa chỉ khác được phép gửi yêu cầu, cách nhau bằng dấu phẩy |
| `SMTP_HOST`, `SMTP_PORT` | `127.0.0.1`, `1025` | Máy chủ gửi email (`SMTP_HOST` bắt buộc ở production) |
| `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS` | `false`, trống, trống | Kết nối và đăng nhập SMTP |
| `MAIL_FROM` | `MEDI-LINK <no-reply@medilinkvn.com>` | Người gửi (bắt buộc ở production) |
| `COOKIE_SECURE` | bật khi production | Chỉ gửi cookie qua HTTPS |
| `TRUST_PROXY` | `0` | Số lớp reverse proxy phía trước |
| `UPLOAD_DIR` | `backend/uploads` | Thư mục lưu ảnh, video |
| `MAX_VIDEO_MB` | `100` | Dung lượng video tối đa |

Phiên đăng nhập hạn 7 ngày, link cấp tài khoản 48 giờ, link đặt lại mật khẩu 1 giờ.

## Hướng dẫn dùng trang quản trị

Mọi người đăng nhập đều sửa được mọi trang. Chỉ **Admin** thấy mục **Tài khoản**.

### Tài khoản

| Việc | Cách làm |
|---|---|
| Cấp tài khoản | Tài khoản → **+ Cấp tài khoản**. Hệ thống tự tạo mật khẩu và hiện ra **một lần**: chép gửi cho người dùng qua kênh riêng. Không cần email; đổi mật khẩu hay không là tuỳ họ |
| Đặt mật khẩu cho người khác | **Đặt mật khẩu**: không cần email, người đó bị đăng xuất trên mọi thiết bị |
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

Khi có video, khung hiển thị theo tỉ lệ **16:9** và tự thu vừa chiều cao màn hình. Sơ đồ Hub – Spoke chia đôi
với phần chữ trên màn hình rộng và giữ đúng tỉ lệ ảnh tải lên, không cắt.

### Sự kiện

Menu **Sự kiện & Video → Sự kiện**, chọn tab Trang chủ hoặc Về MEDI-LINK: thêm, sửa, ẩn, xoá, sắp xếp bằng nút ↑ ↓. Mỗi sự kiện chọn hiện ở trang nào; thứ tự mỗi
trang tính riêng. Chưa có link thì website không hiện "Đọc tiếp". Trang không còn sự kiện nào đang hiện thì
cả khu sự kiện được ẩn.

### Tin tức (trang `/tin-tuc`)

Menu **Trang website → Tin tức**, hai tab:

- **Nội dung**: chữ của trang, mỗi khối một phần — Đầu trang (tiêu đề, mô tả, đường dẫn), Chữ của danh sách bài viết, **Tab lọc bài viết** (thêm, đổi tên, ẩn, sắp xếp tab), Khám phá MEDI-LINK và Khối liên hệ (cột bên phải). Mỗi ô chữ có thêm tuỳ chọn cỡ chữ và màu.
- **Bài viết**: chỉ để xem. Bài viết của trang chính là các **sự kiện đang hiện ở Trang chủ hoặc Về MEDI-LINK** (Trang chủ xếp trước, bài ở cả hai trang chỉ hiện một lần, bài đã ẩn thì không hiện). Bài đầu tiên là **Tin nổi bật**. Thêm, sửa, ẩn, đổi thứ tự bài ở mục **Sự kiện**.

Bài thuộc một tab khi "lĩnh vực" trong nhãn sự kiện (phần sau năm: nhãn "2026 · Câu chuyện" có lĩnh vực "Câu chuyện") trùng với "Lĩnh vực" của tab. Bài không trùng tab nào chỉ hiện ở tab hiện tất cả; tab "Bài viết" báo những bài đó. Nút **Xem thêm** ở khu Sự kiện của Trang chủ và Về MEDI-LINK dẫn tới `/tin-tuc`; link ở chân trang / menu thì sửa ở **Header & Footer**.

### Đối tác và bản đồ

Đối tác → tab **Đối tác**: thêm, sửa, ẩn, sắp xếp (không xoá, chỉ ẩn). Chọn tỉnh trong 34 tỉnh, thành; tỉnh
được tô theo màu chú giải và gắn ghim ở giữa. Muốn đặt ghim hoặc nhãn chỗ khác: tab **Nội dung** →
**Bản đồ** → chọn tỉnh → bấm lên bản đồ → **Lưu**.

### Yêu cầu liên hệ

Liên hệ → tab **Yêu cầu**: lọc, tìm, ghi chú, đánh dấu đã xử lý, xoá. **Email nhận thông báo** đặt người nhận
(để trống thì gửi về email công ty). Yêu cầu luôn được lưu trước khi gửi email; thư lỗi có nhãn
**Gửi email lỗi** và nút **Gửi lại email**.

### Cỡ chữ và màu chữ

Dưới mỗi ô chữ trong các khối nội dung (tiêu đề, mô tả, nút, tên, chức danh…) có nút **Cỡ chữ và màu**: bấm để chọn **cỡ** (Mặc định, Nhỏ 85%, Lớn 120%, Rất lớn 150%) và **màu** (màu của MEDI-LINK hoặc mã `#rrggbb`), rồi **Lưu** khối như thường. **Đặt lại về mặc định** để bỏ.

- Không đổi database: lựa chọn lưu cùng dữ liệu khối. Mỗi ô chữ mới thêm vào `backend/src/modules/content/models/blocks.js` tự có tuỳ chọn này (`withTextStyles` trong `fields.js`); không cần sửa view.
- Website áp bằng cách tìm phần tử đang hiện đúng đoạn chữ đó (`frontend/src/core/content/useContentStyles.js`). Hai ô có chữ giống hệt nhau dùng chung cách hiển thị; ô để trống thì không có gì để áp.
- Cỡ chữ dùng thuộc tính `zoom` nên tự co theo màn hình như chữ khác. Không có ở menu, logo, chân trang (mục Header & Footer), ô chờ, thông báo gửi form, sự kiện và đối tác. Vùng không muốn áp style: thêm `data-no-style` vào thẻ bao ngoài.

### Chuyển ngôn ngữ Việt ⇄ Anh

Nút **VI | EN** ở đầu trang (dải trên cùng khi màn dưới 1200px). Chọn **EN** thì trang được **dịch tự động ngay trên trình duyệt người xem** bằng Google Website Translator (`frontend/src/core/i18n/`):

- Không cần khoá API, không lưu bản dịch vào database; chữ sửa ở trang quản trị cũng được dịch theo.
- Chỉ khi người xem chọn tiếng Anh mới tải script của Google; người dùng tiếng Việt không tải thêm gì. Lựa chọn được nhớ trong cookie `googtrans`.
- Link `/?lang=en` hoặc `/?lang=vi` (có thể gắn sau mọi địa chỉ, ví dụ `/doi-tac?lang=en`) để gửi người khác.
- Bản dịch là tự động nên có thể chưa chuẩn thuật ngữ y khoa. Không có địa chỉ riêng cho bản tiếng Anh (công cụ tìm kiếm chỉ thấy tiếng Việt).
- Không bị dịch: tên thương hiệu ở logo, nút VI | EN và toàn bộ trang quản trị (`translate="no"`). Muốn giữ nguyên một đoạn chữ khác, thêm `translate="no"` vào thẻ chứa nó.
- Không tải được Google (mạng chặn…) thì tự quay về tiếng Việt.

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

### CI/CD

Workflow `.github/workflows/deploy.yml`:

- Pull request: chạy test backend và build frontend.
- Merge vào `main`: build image, đẩy lên registry và triển khai lên máy chủ (`deploy/deploy.sh`). Mỗi lần triển khai chạy `npm run seed`: chỉ thêm khối nội dung còn thiếu (ví dụ trang mới như Tin tức), không ghi đè chữ đã sửa và không thêm lại sự kiện, đối tác đã xoá. Triển khai lỗi thì
  tự quay lại bản trước.

Cần khai báo trong *Settings → Secrets and variables → Actions*: `AWS_ROLE_ARN`, `ARTIFACT_BUCKET`.

Trên máy chủ (`/opt/medilink`):

```bash
docker compose -f current/compose.yml --env-file images.env ps
docker compose -f current/compose.yml --env-file images.env logs -f api
docker compose -f current/compose.yml --env-file images.env exec api node src/scripts/create-admin.js ban@congty.vn "Họ Tên"
```
