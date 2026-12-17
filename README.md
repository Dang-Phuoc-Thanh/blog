# MarketPulse — Blog Marketing Sản Phẩm

React + Vite + Tailwind | Node.js + Express | MongoDB + Mongoose. Đặc tả đầy đủ: [CLAUDE.md](CLAUDE.md).

## Chạy dự án

Cần: Node.js 18+, MongoDB đang chạy (`mongodb://127.0.0.1:27017`).

```bash
# Terminal 1 — API
cd server
npm install
cp .env.example .env     # đổi JWT_SECRET
npm run seed             # tạo dữ liệu mẫu (XOÁ SẠCH database marketpulse)
npm run dev              # http://localhost:5000/api/health

# Terminal 2 — giao diện
cd client
npm install
cp .env.example .env     # đặt VITE_USE_MOCK=false để dùng API thật
npm run dev              # http://localhost:5173
```

Tài khoản mẫu (mật khẩu `123456`): `admin@marketpulse.vn` (quản trị), `author@marketpulse.vn` (tác giả), `user@marketpulse.vn` (thành viên).

Muốn xem giao diện mà không cần server: đặt `VITE_USE_MOCK=true` trong `client/.env` (dữ liệu giả, tải lại trang sẽ reset).

Chi tiết về database: [docs/HUONG_DAN_MONGODB.md](docs/HUONG_DAN_MONGODB.md).

## Lệnh hữu ích

| Thư mục | Lệnh | Tác dụng |
|---|---|---|
| server | `npm run dev` | Chạy API, tự khởi động lại khi sửa code |
| server | `npm run seed` | Xoá sạch và tạo lại dữ liệu mẫu |
| client | `npm run dev` | Chạy giao diện |
| client | `npm run build` | Build production vào `dist/` |
| client | `npm run lint` | Kiểm tra lỗi code |
