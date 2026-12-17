import { validationResult } from 'express-validator';

// Đặt sau các rule của express-validator: có lỗi → 400 với thông báo đầu tiên
export default function validate(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ success: false, message: errors.array()[0].msg });
  next();
}
