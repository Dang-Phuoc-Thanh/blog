import { Category, Comment, DailyStat, Post } from '../models/index.js';
import { escapeRegex, HttpError, ok, today } from '../utils/response.js';
import { uniqueSlug } from '../utils/slugify.js';

const AUTHOR_FIELDS = 'name username avatar bio';
const populatePost = (query) => query.populate('author', AUTHOR_FIELDS).populate('category', 'name slug color');

const isStaff = (user) => ['author', 'admin'].includes(user?.role);
const canManage = (user, post) => user.role === 'admin' || String(post.author) === String(user._id);

// Chỉ nhận các trường này từ client (bỏ qua _id, views, likes, author... nếu gửi lên)
const EDITABLE = ['title', 'slug', 'excerpt', 'content', 'coverImage', 'category', 'tags', 'status', 'featured', 'seo', 'cta'];
const pick = (body) => Object.fromEntries(EDITABLE.filter((k) => body[k] !== undefined).map((k) => [k, body[k]]));

// GET /api/posts?page&limit&q&category&tag&sort&author&status
export async function getPosts(req, res) {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 9));
  const { q, category, tag, sort, author, status } = req.query;

  const filter = {};
  if (status === 'all' && isStaff(req.user)) {
    // Tác giả thấy bản nháp của mình; admin thấy tất cả
    if (req.user.role !== 'admin') filter.$or = [{ status: 'published' }, { author: req.user._id }];
  } else {
    filter.status = 'published';
  }
  if (q) {
    const regex = new RegExp(escapeRegex(q.trim()), 'i');
    filter.$and = [{ $or: [{ title: regex }, { excerpt: regex }, { tags: regex }] }];
  }
  if (category) {
    const cat = await Category.findOne({ slug: category });
    if (!cat) return ok(res, { posts: [], page, totalPages: 1, total: 0 });
    filter.category = cat._id;
  }
  if (tag) filter.tags = tag;
  if (author) filter.author = author;

  const [posts, total] = await Promise.all([
    populatePost(Post.find(filter).select('-content'))
      .sort(sort === 'popular' ? { views: -1 } : { createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    Post.countDocuments(filter),
  ]);
  ok(res, { posts, page, totalPages: Math.max(1, Math.ceil(total / limit)), total });
}

export async function getFeaturedPosts(req, res) {
  ok(res, await populatePost(Post.find({ status: 'published', featured: true }).select('-content')).sort({ createdAt: -1 }).limit(5));
}

export async function getPopularPosts(req, res) {
  ok(res, await populatePost(Post.find({ status: 'published' }).select('-content')).sort({ views: -1 }).limit(5));
}

// GET /api/posts/tags → [{ name, count }]
export async function getTags(req, res) {
  const tags = await Post.aggregate([
    { $match: { status: 'published' } },
    { $unwind: '$tags' },
    { $group: { _id: '$tags', count: { $sum: 1 } } },
    { $sort: { count: -1, _id: 1 } },
    { $project: { _id: 0, name: '$_id', count: 1 } },
  ]);
  ok(res, tags);
}

// GET /api/posts/id/:id (trang sửa bài)
export async function getPostById(req, res) {
  const post = await populatePost(Post.findById(req.params.id));
  if (!post) throw new HttpError(404, 'Không tìm thấy bài viết');
  if (req.user.role !== 'admin' && String(post.author._id) !== String(req.user._id)) throw new HttpError(403, 'Bạn không có quyền sửa bài này');
  ok(res, post);
}

// GET /api/posts/:slug → { post, related }. Chỉ đọc, KHÔNG tăng lượt xem
// (lượt xem tính riêng ở POST /:id/view để tránh đếm trùng khi trang gọi lại API).
export async function getPostBySlug(req, res) {
  const found = await Post.findOne({ slug: req.params.slug }).select('status author');
  const visible = found && (found.status === 'published' || req.user?.role === 'admin' || String(found.author) === String(req.user?._id));
  if (!visible) throw new HttpError(404, 'Không tìm thấy bài viết');

  const post = await populatePost(Post.findById(found._id));

  const related = await populatePost(
    Post.find({ status: 'published', category: post.category?._id, _id: { $ne: post._id } }).select('-content'),
  ).sort({ views: -1 }).limit(3);

  ok(res, { post, related });
}

// POST /api/posts/:id/view → +1 lượt xem cho bài và cho thống kê ngày hôm nay.
// Client chỉ gọi 1 lần mỗi bài trong một phiên trình duyệt (xem services/postService.js).
export async function recordView(req, res) {
  const post = await Post.findOneAndUpdate({ _id: req.params.id, status: 'published' }, { $inc: { views: 1 } }, { new: true }).select('views');
  if (!post) throw new HttpError(404, 'Không tìm thấy bài viết');
  await DailyStat.updateOne({ date: today() }, { $inc: { views: 1 } }, { upsert: true });
  ok(res, { views: post.views });
}

export async function createPost(req, res) {
  const data = pick(req.body);
  data.slug = await uniqueSlug(Post, data.slug || data.title);
  const post = await Post.create({ ...data, author: req.user._id });
  ok(res, await populatePost(Post.findById(post._id)), 'Đã tạo bài viết', 201);
}

export async function updatePost(req, res) {
  const post = await Post.findById(req.params.id);
  if (!post) throw new HttpError(404, 'Không tìm thấy bài viết');
  if (!canManage(req.user, post)) throw new HttpError(403, 'Bạn không có quyền sửa bài này');

  const data = pick(req.body);
  if (data.slug !== undefined || data.title !== undefined) {
    data.slug = await uniqueSlug(Post, data.slug || data.title || post.title, post._id);
  }
  post.set(data);
  await post.save(); // save() để chạy hook tính lại readingTime
  ok(res, await populatePost(Post.findById(post._id)), 'Đã cập nhật bài viết');
}

export async function deletePost(req, res) {
  const post = await Post.findById(req.params.id);
  if (!post) throw new HttpError(404, 'Không tìm thấy bài viết');
  if (!canManage(req.user, post)) throw new HttpError(403, 'Bạn không có quyền xoá bài này');
  await Promise.all([post.deleteOne(), Comment.deleteMany({ post: post._id })]);
  ok(res, null, 'Đã xoá bài viết');
}

// POST /api/posts/:id/like → bật/tắt tim
export async function toggleLike(req, res) {
  const post = await Post.findOne({ _id: req.params.id, status: 'published' }).select('likes');
  if (!post) throw new HttpError(404, 'Không tìm thấy bài viết');
  const liked = post.likes.some((id) => String(id) === String(req.user._id));
  const updated = await Post.findByIdAndUpdate(
    post._id,
    liked ? { $pull: { likes: req.user._id } } : { $addToSet: { likes: req.user._id } },
    { new: true },
  ).select('likes');
  ok(res, { likes: updated.likes.length, liked: !liked });
}
