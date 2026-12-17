import { Category, Post } from '../models/index.js';
import { HttpError, ok } from '../utils/response.js';
import { slugify } from '../utils/slugify.js';

// GET /api/categories → kèm postCount (số bài đã đăng)
export async function getCategories(req, res) {
  const [categories, counts] = await Promise.all([
    Category.find().sort({ createdAt: 1 }).lean(),
    Post.aggregate([{ $match: { status: 'published' } }, { $group: { _id: '$category', count: { $sum: 1 } } }]),
  ]);
  const countMap = Object.fromEntries(counts.map((c) => [String(c._id), c.count]));
  ok(res, categories.map((c) => ({ ...c, postCount: countMap[String(c._id)] || 0 })));
}

const pickCategory = ({ name, slug, description, color }) => ({ name, slug: slugify(slug || name), description, color });

export async function createCategory(req, res) {
  ok(res, await Category.create(pickCategory(req.body)), 'Đã tạo danh mục', 201);
}

export async function updateCategory(req, res) {
  const category = await Category.findByIdAndUpdate(req.params.id, pickCategory(req.body), { new: true, runValidators: true });
  if (!category) throw new HttpError(404, 'Không tìm thấy danh mục');
  ok(res, category, 'Đã cập nhật danh mục');
}

export async function deleteCategory(req, res) {
  if (await Post.exists({ category: req.params.id })) throw new HttpError(400, 'Danh mục đang có bài viết, không thể xoá');
  const category = await Category.findByIdAndDelete(req.params.id);
  if (!category) throw new HttpError(404, 'Không tìm thấy danh mục');
  ok(res, null, 'Đã xoá danh mục');
}
