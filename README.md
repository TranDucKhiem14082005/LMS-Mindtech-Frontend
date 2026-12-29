# MindTech LMS - Frontend

Giao diện của MindTech Robotics LMS, gồm hai ứng dụng dùng chung một bộ design token.

| Thư mục | Nội dung | Địa chỉ khi dev |
|---|---|---|
| `apps/web` | React 18 + Vite cho Admin, giáo viên, học sinh | http://localhost:5173/app/ |
| `apps/landing` | Next.js 14 cho trang giới thiệu | http://localhost:3000 |
| `packages/design-tokens` | Màu, chữ, khoảng cách, font tự host, logo và ảnh khóa học | |
| `mock` | API giả lập, chỉ dùng khi dev | http://localhost:4010 |

## Chạy

Cần Node.js 20 trở lên và Backend ở http://localhost:4000.

```bash
npm install
npm run dev:web
npm run dev:landing
```

Chưa có Backend thì dùng API giả lập (tài khoản `admin`, `giaovien`, `hocsinh`, mật khẩu `matkhau123`):

```bash
npm run mock
API_PROXY_TARGET=http://localhost:4010 npm run dev:web
API_INTERNAL_URL=http://localhost:4010 npm run dev:landing
```

Biến môi trường: xem `apps/web/.env.example` và `apps/landing/.env.example`. Muốn đổi thì chép thành `.env.local` trong cùng thư mục.

## Test và build

```bash
npm test
npm run build
```

Kịch bản demo đầy đủ trên trình duyệt thật (cần Chrome, một hệ thống đang chạy và tài khoản Admin). Kịch bản tạo dữ liệu mới nên không chạy trên Prod:

```bash
E2E_BASE_URL=http://localhost:5173 E2E_LANDING_URL=http://localhost:3000 \
E2E_ADMIN_USER=admin E2E_ADMIN_PASSWORD=... npm run e2e
```

Đổi `npm run e2e` thành `npm run e2e:extensions` để kiểm tra các tính năng mở rộng (tự đăng ký, dạng câu hỏi mới, khóa bài, nhật ký, xuất CSV).

Chrome không nằm ở đường dẫn mặc định của Windows thì đặt thêm `E2E_CHROME`.

## Docker

Build từ gốc repo:

```bash
docker build -f apps/web/Dockerfile -t mindtech-web .
docker build -f apps/landing/Dockerfile -t mindtech-landing .
```

- `mindtech-web` nghe cổng 8080, phục vụ dưới `/app/`.
- `mindtech-landing` nghe cổng 3000, đọc `API_INTERNAL_URL` và `SITE_URL` lúc chạy. `NEXT_PUBLIC_APP_URL` là build arg, mặc định `/app/`.
- Reverse proxy phía trước đưa `/` tới landing, `/app/` tới web, `/api/` tới Backend trên cùng một origin.
