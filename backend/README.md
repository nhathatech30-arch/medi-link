# MediLink – Backend

Node.js + Express 5 + PostgreSQL. Một ứng dụng, chia theo **module nghiệp vụ**, mỗi module theo MVC.

```
backend/
├─ migrations/        # SQL, chạy theo thứ tự tên, mỗi file một lần
├─ seeds/             # nội dung ban đầu (xuất từ frontend, không sửa tay)
├─ uploads/           # ảnh tải lên (không đưa vào git)
├─ tests/
└─ src/
   ├─ app.js, server.js
   ├─ core/           # cấu hình, kết nối DB, lỗi, kiểm dữ liệu, bảo mật, email
   ├─ scripts/        # migrate, seed, create-admin
   └─ modules/<module>/
      ├─ models/      # M: truy vấn SQL
      ├─ controllers/ # C: nhận yêu cầu, kiểm dữ liệu, trả lời
      ├─ views/       # V: định dạng JSON
      ├─ services/    # nghiệp vụ; module khác chỉ gọi qua đây
      └─ routes.js
```

Module: `auth`, `users`, `content`, `media`, `events`, `partners`, `contact`.

## Lệnh

| Lệnh | Việc |
|---|---|
| `npm run dev` | Chạy, tự khởi động lại khi sửa mã |
| `npm start` | Chạy |
| `npm run migrate` | Tạo / cập nhật bảng |
| `npm run seed` | Nạp nội dung ban đầu. Chỉ thêm phần còn thiếu, không ghi đè |
| `npm run setup` | `migrate` + `seed` |
| `npm run create-admin -- email "Họ Tên"` | Tạo Admin hoặc khôi phục quyền Admin |
| `npm test` | Kiểm thử (cần PostgreSQL đang chạy) |

Test dùng database `medilink_test` (tự tạo, **bị xoá sạch mỗi lần chạy**) và từ chối chạy trên database có tên
không kết thúc bằng `_test`. Đổi địa chỉ bằng `TEST_DATABASE_URL`. Email trong test là giả, không gửi đi đâu.

## API

| Đường dẫn | Quyền | Việc |
|---|---|---|
| `GET /api/health` | công khai | Kiểm tra máy chủ và DB |
| `GET /api/public/pages/:page` | công khai | Nội dung một trang (`home`, `about`, `center`, `partners`, `contact`) |
| `POST /api/contact` | công khai | Gửi form liên hệ |
| `/api/auth/*` | công khai / đăng nhập | `login`, `logout`, `me`, `forgot`, `password/check`, `password/set`, `password/change` |
| `/api/admin/users` | Admin | Cấp (kèm hoặc không kèm mật khẩu), sửa, khoá, mở khoá, đặt / cấp lại mật khẩu, gửi lại link |
| `/api/admin/pages` | đăng nhập | Xem, lưu (kèm `version`), lịch sử, khôi phục |
| `/api/admin/media` | đăng nhập | Thư viện ảnh |
| `/api/admin/events`, `/partners`, `/contacts` | đăng nhập | Sự kiện, đối tác, yêu cầu liên hệ |

Lỗi trả về `{ "error": { "code", "message", "fields"? } }`. Sửa trên bản cũ trả `409 stale_version`.

## Bảo mật

- Mật khẩu băm bằng scrypt; mật khẩu tối thiểu 10 ký tự.
- Mật khẩu do Admin đặt là tạm: chưa đổi thì `/api/admin/*` trả `403 password_change_required`. Mật khẩu mới
  phải khác mật khẩu cũ.
- Cookie phiên `httpOnly`, `SameSite=Strict`, hạn 7 ngày. DB chỉ lưu mã băm của phiên và link đặt mật khẩu.
- Link đặt mật khẩu dùng một lần; token đặt sau dấu `#` nên không vào nhật ký máy chủ web.
- Mọi yêu cầu thay đổi dữ liệu phải có `Origin` nằm trong `APP_URL` / `ALLOWED_ORIGINS`.
- Giới hạn số lần đăng nhập sai, gửi link, gửi form (chỉnh trong `src/core/config.js`). Bộ đếm nằm trong bộ
  nhớ: khởi động lại là về 0, và chạy nhiều bản backend song song thì mỗi bản đếm riêng.
- Ảnh tải lên được kiểm byte đầu, giải mã lại và đổi sang WebP; không nhận SVG.
- Video chỉ nhận MP4 / WebM theo nội dung tệp, lưu nguyên (không chuyển mã), tối đa `MAX_VIDEO_MB` (mặc định
  100; đổi thì sửa cả chữ gợi ý ở `blocks.js` và `frontend/src/admin/media/upload.js`).
- Liên kết nhập ở trang quản trị chỉ nhận `/`, `#`, `http(s)`, `mailto`, `tel`.

## Thêm một ô nội dung mới

1. Thêm trường vào khối trong `src/modules/content/models/blocks.js` (form quản trị tự hiện).
2. Thêm giá trị mặc định cùng tên vào model ở `frontend/src/modules/…/models`.
3. Khối đã có trong DB chưa có trường mới: website dùng giá trị mặc định, còn lần lưu đầu tiên người quản trị
   phải điền trường bắt buộc.
4. Chạy `npm run export-seed` ở frontend để cập nhật `seeds/` cho lần cài mới.

## Triển khai

1. Biến môi trường (xem `.env.example`), bắt buộc khi `NODE_ENV=production`: `DATABASE_URL`, `APP_URL`
   (https), `SMTP_HOST`, `MAIL_FROM`; thường cần thêm `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`.
2. Để trống `ALLOWED_ORIGINS`, trừ khi website có thêm địa chỉ khác.
3. Cookie chỉ gửi qua HTTPS ở production, nên website phải chạy HTTPS.
4. `npm ci --omit=dev && npm run setup && npm run create-admin -- …`, rồi `npm start` dưới trình quản lý tiến
   trình (systemd, pm2…).
5. Web server phục vụ `frontend/dist` và chuyển `/api`, `/uploads` sang backend. Hai quy tắc này phải đứng
   **trước** quy tắc trả mọi đường dẫn về `index.html`. Đặt `TRUST_PROXY=1` (số lớp proxy) để giới hạn số lần
   gửi tính đúng theo IP khách. Giới hạn dung lượng yêu cầu của proxy ít nhất 105 MB để tải được video.
   - Hosting tĩnh dùng `frontend/public/_redirects` (Netlify, Cloudflare Pages) hiện **chỉ** có quy tắc trả về
     `index.html`: cần thêm cách chuyển tiếp `/api` và `/uploads` tới backend theo hướng dẫn của nhà cung cấp.
6. Sao lưu định kỳ **cả** cơ sở dữ liệu và thư mục ảnh (`UPLOAD_DIR`).
