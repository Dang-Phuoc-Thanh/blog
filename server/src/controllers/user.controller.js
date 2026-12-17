import { Comment, Post, User } from '../models/index.js';
import { HttpError, ok } from '../utils/response.js';

// GET /api/users/:username (trang tác giả, công khai: không trả email)
export async function getByUsername(req, res) {
  const user = await User.findOne({ username: req.params.username.toLowerCase() }).select('name username avatar bio role createdAt');
  if (!user) throw new HttpError(404, 'Không tìm thấy tác giả');
  ok(res, user);
}

// PUT /api/users/me
export async function updateMe(req, res) {
  const { name, bio, avatar } = req.body;
  const user = await User.findByIdAndUpdate(req.user._id, { name, bio, avatar }, { new: true, runValidators: true });
  ok(res, user, 'Đã cập nhật hồ sơ');
}

// PUT /api/users/me/password { currentPassword, newPassword }
export async function changePassword(req, res) {
  const user = await User.findById(req.user._id).select('+password');
  if (!(await user.matchPassword(req.body.currentPassword))) throw new HttpError(400, 'Mật khẩu hiện tại không đúng');
  if (req.body.currentPassword === req.body.newPassword) throw new HttpError(400, 'Mật khẩu mới phải khác mật khẩu hiện tại');
  user.password = req.body.newPassword;
  await user.save(); // hook pre('save') sẽ hash mật khẩu mới
  ok(res, null, 'Đã đổi mật khẩu');
}

export async function getUsers(req, res) {
  ok(res, await User.find().sort({ createdAt: -1 }));
}

// PATCH /api/users/:id { role }
export async function updateRole(req, res) {
  if (String(req.params.id) === String(req.user._id)) throw new HttpError(400, 'Không thể tự đổi vai trò của chính mình');
  const user = await User.findByIdAndUpdate(req.params.id, { role: req.body.role }, { new: true, runValidators: true });
  if (!user) throw new HttpError(404, 'Không tìm thấy người dùng');
  ok(res, user, 'Đã đổi vai trò');
}

export async function deleteUser(req, res) {
  const { id } = req.params;
  if (String(id) === String(req.user._id)) throw new HttpError(400, 'Không thể tự xoá tài khoản của mình');
  if (await Post.exists({ author: id })) throw new HttpError(400, 'Người dùng còn bài viết. Hãy xoá hoặc chuyển bài trước');
  const user = await User.findByIdAndDelete(id);
  if (!user) throw new HttpError(404, 'Không tìm thấy người dùng');
  await Promise.all([Comment.deleteMany({ user: id }), Post.updateMany({ likes: id }, { $pull: { likes: id } })]);
  ok(res, null, 'Đã xoá người dùng');
}
