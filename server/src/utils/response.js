// Định dạng response thống nhất: { success, data, message }
export const ok = (res, data = null, message = '', status = 200) => res.status(status).json({ success: true, data, message });

export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export const escapeRegex = (s = '') => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
// Ngày theo giờ máy chủ (VD giờ Việt Nam), dạng YYYY-MM-DD. Không dùng toISOString() vì đó là giờ UTC.
export const localDate = (d = new Date()) => d.toLocaleDateString('sv-SE');
export const today = () => localDate();
