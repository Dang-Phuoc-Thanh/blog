import { Comment, Contact, DailyStat, Post, Subscriber } from '../models/index.js';
import { localDate, ok } from '../utils/response.js';

// GET /api/stats (admin)
export async function getStats(req, res) {
  const days = Array.from({ length: 30 }, (_, i) => localDate(new Date(Date.now() - (29 - i) * 86400000)));

  const [posts, drafts, viewAgg, subscribers, comments, unreadContacts, topPosts, daily] = await Promise.all([
    Post.countDocuments({ status: 'published' }),
    Post.countDocuments({ status: 'draft' }),
    Post.aggregate([{ $group: { _id: null, views: { $sum: '$views' } } }]),
    Subscriber.countDocuments(),
    Comment.countDocuments(),
    Contact.countDocuments({ isRead: false }),
    Post.find({ status: 'published' }).select('-content').sort({ views: -1 }).limit(5).populate('category', 'name slug color'),
    DailyStat.find({ date: { $gte: days[0] } }).lean(),
  ]);

  const byDate = Object.fromEntries(daily.map((d) => [d.date, d.views]));
  ok(res, {
    totals: { posts, drafts, views: viewAgg[0]?.views || 0, subscribers, comments, unreadContacts },
    topPosts,
    viewsByDay: days.map((date) => ({ date, views: byDate[date] || 0 })),
  });
}

// GET /api/stats/me (author, admin) → thống kê bài viết của chính người đăng nhập.
// Trả về từng bài kèm lượt xem / thích / bình luận để client lọc và tính tổng.
export async function getMyStats(req, res) {
  const posts = await Post.find({ author: req.user._id })
    .select('title slug status featured views likes category coverImage createdAt')
    .populate('category', 'name slug color')
    .sort({ createdAt: -1 })
    .lean();

  const commentCounts = await Comment.aggregate([
    { $match: { post: { $in: posts.map((p) => p._id) } } },
    { $group: { _id: '$post', count: { $sum: 1 } } },
  ]);
  const commentMap = Object.fromEntries(commentCounts.map((c) => [String(c._id), c.count]));

  ok(res, {
    posts: posts.map((p) => ({ ...p, likes: p.likes.length, comments: commentMap[String(p._id)] || 0 })),
  });
}
