import { Contact } from '../models/index.js';
import { HttpError, ok } from '../utils/response.js';

export async function sendContact(req, res) {
  const { name, email, subject, message } = req.body;
  await Contact.create({ name, email, subject, message });
  ok(res, null, 'Đã gửi lời nhắn', 201);
}

export async function getContacts(req, res) {
  ok(res, await Contact.find().sort({ createdAt: -1 }));
}

// PATCH /api/contacts/:id { isRead }
export async function updateContact(req, res) {
  const contact = await Contact.findByIdAndUpdate(req.params.id, { isRead: req.body.isRead !== false }, { new: true });
  if (!contact) throw new HttpError(404, 'Không tìm thấy liên hệ');
  ok(res, contact);
}
