import jwt from 'jsonwebtoken';
import { User } from '../models/index.js';
import { HttpError } from '../utils/response.js';

async function readUser(req) {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) return null;
  try {
    const { id } = jwt.verify(header.slice(7), process.env.JWT_SECRET);
    return await User.findById(id);
  } catch {
    return null;
  }
}

// Bắt buộc đăng nhập
export async function protect(req, res, next) {
  req.user = await readUser(req);
  if (!req.user) throw new HttpError(401, 'Vui lòng đăng nhập');
  next();
}

// Không bắt buộc: có token hợp lệ thì gắn req.user (VD: staff xem được bản nháp)
export async function optionalAuth(req, res, next) {
  req.user = await readUser(req);
  next();
}
