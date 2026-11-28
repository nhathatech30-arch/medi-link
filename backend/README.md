# MediLink – Backend (chưa triển khai)

Thư mục này giữ chỗ cho backend **Node.js + PostgreSQL**. Hiện dự án chỉ chạy frontend tĩnh.

## Kiến trúc dự kiến: Modular Monolith + MVC

Một ứng dụng Node.js (Express) duy nhất, chia theo **module nghiệp vụ** — trùng tên với module ở `frontend/src/modules` để dễ đối chiếu. Mỗi module tự chứa đủ M-V-C của mình; module chỉ gọi nhau qua `service` công khai, không truy cập thẳng bảng của module khác.

```
backend/
├─ src/
│  ├─ app.js                 # khởi tạo Express, đăng ký router của từng module
│  ├─ server.js              # điểm chạy
│  ├─ core/                  # dùng chung: config, kết nối PostgreSQL, logger, middleware lỗi
│  └─ modules/
│     ├─ about/
│     ├─ news/
│     ├─ experts/
│     ├─ pillars/
│     ├─ network/            # Hub–Spoke + bệnh viện liên kết
│     ├─ services/           # 12 dịch vụ SMO
│     └─ contact/            # yêu cầu hợp tác / báo giá
│        ├─ models/          # M: truy vấn PostgreSQL (repository)
│        ├─ controllers/     # C: nhận request, gọi service, trả response
│        ├─ views/           # V: định dạng JSON trả về (serializer/DTO)
│        ├─ services/        # nghiệp vụ, API công khai cho module khác
│        └─ routes.js        # /api/<module>
├─ migrations/               # SQL migration theo module
└─ package.json
```

## Hợp đồng với frontend

Frontend đang lấy dữ liệu tĩnh trong `frontend/src/modules/<module>/models/*.model.js`. Khi backend sẵn sàng, chỉ cần thay các hàm `get…()` trong những file đó bằng lời gọi `fetch('/api/<module>')`, còn controller (hook) và view giữ nguyên.
