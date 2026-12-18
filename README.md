# MarketPulse — Blog Marketing Sản Phẩm

React + Vite + Tailwind | Node.js + Express | MongoDB + Mongoose. Đặc tả đầy đủ: [CLAUDE.md](CLAUDE.md).

## Chạy dự án

Cần: Node.js 18+, MongoDB đang chạy (`mongodb://127.0.0.1:27017`).

```bash
# Terminal 1 — API
cd server
npm install
# tạo file server/.env (xem nội dung bên dưới)
npm run seed             # tạo dữ liệu mẫu (XOÁ SẠCH database marketpulse)
npm run dev              # http://localhost:5000/api/health

# Terminal 2 — giao diện
cd client
npm install
# tạo file client/.env (xem nội dung bên dưới)
npm run dev              # http://localhost:5173
```

`server/.env`
```
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/marketpulse
JWT_SECRET=doi_chuoi_bi_mat_nay
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
GROQ_API_KEY=             # viết bài bằng AI, lấy key tại https://console.groq.com/keys
```

`client/.env`
```
VITE_API_URL=http://localhost:5000/api
VITE_USE_MOCK=false
```

Tài khoản mẫu (mật khẩu `123456`): `admin@marketpulse.vn` (quản trị), `author@marketpulse.vn` (tác giả), `user@marketpulse.vn` (thành viên).

Muốn xem giao diện mà không cần server: đặt `VITE_USE_MOCK=true` trong `client/.env` (dữ liệu giả, tải lại trang sẽ reset).

## Lệnh hữu ích

| Thư mục | Lệnh | Tác dụng |
|---|---|---|
| server | `npm run dev` | Chạy API, tự khởi động lại khi sửa code |
| server | `npm run seed` | Xoá sạch và tạo lại dữ liệu mẫu |
| server | `npm run backup` | Sao lưu database + ảnh upload vào `server/backup/` |
| server | `npm run restore` | Xoá sạch database rồi khôi phục từ `server/backup/` |
| client | `npm run dev` | Chạy giao diện |
| client | `npm run build` | Build production vào `dist/` |
| client | `npm run lint` | Kiểm tra lỗi code |
