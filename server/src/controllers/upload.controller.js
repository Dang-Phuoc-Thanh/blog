import { HttpError, ok } from '../utils/response.js';

// POST /api/upload (field "image") → { url: '/uploads/abc.png' }
// Lưu đường dẫn TƯƠNG ĐỐI: đổi tên miền / deploy lên server khác thì ảnh vẫn đúng.
// Khi dev, Vite chuyển tiếp /uploads sang server (xem client/vite.config.js).
export async function uploadImage(req, res) {
  if (!req.file) throw new HttpError(400, 'Chưa chọn ảnh');
  ok(res, { url: `/uploads/${req.file.filename}` }, 'Đã tải ảnh lên', 201);
}
