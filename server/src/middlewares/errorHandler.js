// Bắt mọi lỗi được ném ra / next(err) và trả về { success: false, message }
export function notFound(req, res) {
  res.status(404).json({ success: false, message: `Không tìm thấy ${req.originalUrl}` });
}

// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  let status = err.status || 500;
  let message = err.message || 'Lỗi máy chủ';

  if (err.name === 'CastError') {
    status = 400;
    message = 'ID không hợp lệ';
  } else if (err.name === 'ValidationError') {
    status = 400;
    message = Object.values(err.errors)[0].message;
  } else if (err.code === 11000) {
    status = 400;
    const field = Object.keys(err.keyValue || {})[0];
    const labels = { email: 'Email', username: 'Username', slug: 'Đường dẫn (slug)', name: 'Tên' };
    message = `${labels[field] || field} đã tồn tại`;
  } else if (err.code === 'LIMIT_FILE_SIZE') {
    status = 400;
    message = 'Ảnh tối đa 3MB';
  } else if (err.type === 'entity.too.large') {
    status = 413;
    message = 'Dữ liệu gửi lên quá lớn';
  }

  if (status >= 500) console.error(err);
  res.status(status).json({ success: false, message: status >= 500 && process.env.NODE_ENV === 'production' ? 'Lỗi máy chủ' : message });
}
