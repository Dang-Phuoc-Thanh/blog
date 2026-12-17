import { Comment, Post } from '../models/index.js';
import { HttpError, ok } from '../utils/response.js';

const withUser = (query) => query.populate('user', 'name username avatar');

// GET /api/posts/:id/comments
export async function getCommentsByPost(req, res) {
  ok(res, await withUser(Comment.find({ post: req.params.id })).sort({ createdAt: 1 }));
}

// POST /api/posts/:id/comments
export async function addComment(req, res) {
  if (!(await Post.exists({ _id: req.params.id, status: 'published' }))) throw new HttpError(404, 'Không tìm thấy bài viết');
  const comment = await Comment.create({ post: req.params.id, user: req.user._id, content: req.body.content });
  ok(res, await withUser(Comment.findById(comment._id)), 'Đã gửi bình luận', 201);
}

// GET /api/comments (admin)
export async function getAllComments(req, res) {
  ok(res, await withUser(Comment.find()).populate('post', 'title slug').sort({ createdAt: -1 }).limit(500));
}

// DELETE /api/comments/:id (chủ comment hoặc admin)
export async function deleteComment(req, res) {
  const comment = await Comment.findById(req.params.id);
  if (!comment) throw new HttpError(404, 'Không tìm thấy bình luận');
  if (req.user.role !== 'admin' && String(comment.user) !== String(req.user._id)) throw new HttpError(403, 'Bạn không có quyền xoá bình luận này');
  await comment.deleteOne();
  ok(res, null, 'Đã xoá bình luận');
}
