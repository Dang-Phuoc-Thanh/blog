import { Subscriber } from '../models/index.js';
import { HttpError, ok } from '../utils/response.js';

export async function subscribe(req, res) {
  const email = req.body.email.toLowerCase().trim();
  if (await Subscriber.exists({ email })) throw new HttpError(400, 'Email này đã đăng ký rồi');
  await Subscriber.create({ email });
  ok(res, null, 'Đăng ký nhận bản tin thành công', 201);
}

export async function getSubscribers(req, res) {
  ok(res, await Subscriber.find().sort({ createdAt: -1 }));
}

// GET /api/subscribers/export → file CSV (có BOM để Excel đọc đúng tiếng Việt)
export async function exportSubscribers(req, res) {
  const subscribers = await Subscriber.find().sort({ createdAt: -1 }).lean();
  const cell = (v) => `"${String(v).replace(/"/g, '""')}"`;
  const rows = [['email', 'createdAt'], ...subscribers.map((s) => [s.email, s.createdAt.toISOString()])];
  const csv = `\uFEFF${rows.map((r) => r.map(cell).join(',')).join('\r\n')}`;
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', `attachment; filename="subscribers-${new Date().toISOString().slice(0, 10)}.csv"`);
  res.send(csv);
}
