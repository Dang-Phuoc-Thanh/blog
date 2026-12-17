import { User } from '../models/index.js';
import generateToken from '../utils/generateToken.js';
import { HttpError, ok } from '../utils/response.js';

// toJSON của User đã bỏ password (xem models/User.js)
const authPayload = (user) => ({ user, token: generateToken(user._id) });

export async function register(req, res) {
  const { name, username, email, password } = req.body;
  const user = await User.create({ name, username, email, password, role: 'user' }); // luôn là user, không cho tự chọn role
  ok(res, authPayload(user), 'Đăng ký thành công', 201);
}

export async function login(req, res) {
  const { email, password } = req.body;
  const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
  if (!user || !(await user.matchPassword(password))) throw new HttpError(401, 'Email hoặc mật khẩu không đúng');
  ok(res, authPayload(user), 'Đăng nhập thành công');
}

export async function getMe(req, res) {
  ok(res, req.user);
}
