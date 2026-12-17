import { HttpError } from '../utils/response.js';

// Dùng sau protect. authorize('admin') hoặc authorize('author', 'admin')
export const authorize = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user?.role)) throw new HttpError(403, 'Bạn không có quyền thực hiện thao tác này');
  next();
};

export const isAdmin = authorize('admin');
export const isStaff = authorize('author', 'admin');
