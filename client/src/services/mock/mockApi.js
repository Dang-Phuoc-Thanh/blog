// Giả lập các endpoint của server (dữ liệu lưu trong bộ nhớ, tải lại trang sẽ reset).
// Mỗi hàm trả về đúng phần "data" mà API thật sẽ trả.
import * as db from './mockData.js';
import { slugify } from '../../utils/slugify.js';
import { readingTime } from '../../utils/readingTime.js';
import { TOKEN_KEY } from '../api.js';

const delay = (data, ms = 200) => new Promise((resolve) => setTimeout(() => resolve(structuredClone(data)), ms));
const fail = (message) => new Promise((_, reject) => setTimeout(() => reject(new Error(message)), 200));
const newId = () => Math.random().toString(36).slice(2, 10);

const publicUser = ({ password, ...user }) => user;
const currentUser = () => db.users.find((u) => u._id === localStorage.getItem(TOKEN_KEY));

// Giống Mongoose .populate('author category')
const populate = (post) => {
  const author = db.users.find((u) => u._id === post.author);
  return {
    ...post,
    author: author && { _id: author._id, name: author.name, username: author.username, avatar: author.avatar, bio: author.bio },
    category: db.categories.find((c) => c._id === post.category),
  };
};

const published = () => db.posts.filter((p) => p.status === 'published');

/* ---------- Auth ---------- */
export function login({ email, password }) {
  const user = db.users.find((u) => u.email === email && u.password === password);
  if (!user) return fail('Email hoặc mật khẩu không đúng');
  localStorage.setItem(TOKEN_KEY, user._id);
  return delay({ user: publicUser(user), token: user._id });
}

export function register({ name, username, email, password }) {
  if (db.users.some((u) => u.email === email)) return fail('Email đã được sử dụng');
  if (db.users.some((u) => u.username === username)) return fail('Username đã tồn tại');
  const user = { _id: newId(), name, username, email, password, role: 'user', avatar: '', bio: '', createdAt: new Date().toISOString() };
  db.users.push(user);
  localStorage.setItem(TOKEN_KEY, user._id);
  return delay({ user: publicUser(user), token: user._id });
}

export function getMe() {
  const user = currentUser();
  return user ? delay(publicUser(user)) : fail('Chưa đăng nhập');
}

/* ---------- Posts ---------- */
export function getPosts({ page = 1, limit = 9, q, category, tag, sort = 'newest', author, status } = {}) {
  let list = status === 'all' ? [...db.posts] : published();
  if (q) list = list.filter((p) => `${p.title} ${p.excerpt}`.toLowerCase().includes(q.toLowerCase()));
  if (category) {
    const cat = db.categories.find((c) => c.slug === category);
    list = list.filter((p) => p.category === cat?._id);
  }
  if (tag) list = list.filter((p) => p.tags.includes(tag));
  if (author) list = list.filter((p) => p.author === author);
  list.sort((a, b) => (sort === 'popular' ? b.views - a.views : new Date(b.createdAt) - new Date(a.createdAt)));
  const total = list.length;
  const start = (page - 1) * limit;
  return delay({
    posts: list.slice(start, start + Number(limit)).map(populate),
    page: Number(page),
    totalPages: Math.max(1, Math.ceil(total / limit)),
    total,
  });
}

export const getFeaturedPosts = () => delay(published().filter((p) => p.featured).map(populate));
export const getPopularPosts = () => delay([...published()].sort((a, b) => b.views - a.views).slice(0, 5).map(populate));

export function getPostBySlug(slug) {
  const post = db.posts.find((p) => p.slug === slug);
  if (!post) return fail('Không tìm thấy bài viết');
  const related = published()
    .filter((p) => p.category === post.category && p._id !== post._id)
    .slice(0, 3)
    .map(populate);
  return delay({ post: populate(post), related });
}

export function recordView(id) {
  const post = db.posts.find((p) => p._id === id);
  if (post) post.views += 1;
  return delay({ views: post?.views });
}

export function getPostById(id) {
  const post = db.posts.find((p) => p._id === id);
  return post ? delay(populate(post)) : fail('Không tìm thấy bài viết');
}

export function createPost(data) {
  const user = currentUser();
  const post = {
    ...data,
    _id: newId(),
    slug: data.slug || slugify(data.title),
    author: user._id,
    views: 0,
    likes: [],
    readingTime: readingTime(data.content),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  db.posts.push(post);
  return delay(populate(post));
}

export function updatePost(id, data) {
  const post = db.posts.find((p) => p._id === id);
  if (!post) return fail('Không tìm thấy bài viết');
  Object.assign(post, data, { readingTime: readingTime(data.content ?? post.content), updatedAt: new Date().toISOString() });
  return delay(populate(post));
}

export function deletePost(id) {
  const index = db.posts.findIndex((p) => p._id === id);
  if (index >= 0) db.posts.splice(index, 1);
  return delay(null);
}

export function toggleLike(id) {
  const user = currentUser();
  if (!user) return fail('Vui lòng đăng nhập để thả tim');
  const post = db.posts.find((p) => p._id === id);
  post.likes = post.likes.includes(user._id) ? post.likes.filter((u) => u !== user._id) : [...post.likes, user._id];
  return delay({ likes: post.likes.length, liked: post.likes.includes(user._id) });
}

export function getTags() {
  const counts = {};
  published().forEach((p) => p.tags.forEach((t) => { counts[t] = (counts[t] || 0) + 1; }));
  return delay(Object.entries(counts).map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count));
}

/* ---------- Categories ---------- */
export const getCategories = () => delay(db.categories.map((c) => ({ ...c, postCount: published().filter((p) => p.category === c._id).length })));

export function createCategory(data) {
  const cat = { ...data, _id: newId(), slug: data.slug || slugify(data.name) };
  db.categories.push(cat);
  return delay(cat);
}

export function updateCategory(id, data) {
  const cat = db.categories.find((c) => c._id === id);
  Object.assign(cat, data, { slug: data.slug || slugify(data.name) });
  return delay(cat);
}

export function deleteCategory(id) {
  if (db.posts.some((p) => p.category === id)) return fail('Danh mục đang có bài viết, không thể xoá');
  db.categories.splice(db.categories.findIndex((c) => c._id === id), 1);
  return delay(null);
}

/* ---------- Comments ---------- */
const populateComment = (c) => {
  const user = db.users.find((u) => u._id === c.user);
  const post = db.posts.find((p) => p._id === c.post);
  return { ...c, user: user && { _id: user._id, name: user.name, avatar: user.avatar }, post: post && { _id: post._id, title: post.title, slug: post.slug } };
};

export const getCommentsByPost = (postId) => delay(db.comments.filter((c) => c.post === postId).map(populateComment));
export const getAllComments = () => delay([...db.comments].reverse().map(populateComment));

export function addComment(postId, content) {
  const user = currentUser();
  if (!user) return fail('Vui lòng đăng nhập để bình luận');
  const comment = { _id: newId(), post: postId, user: user._id, content, createdAt: new Date().toISOString() };
  db.comments.push(comment);
  return delay(populateComment(comment));
}

export function deleteComment(id) {
  db.comments.splice(db.comments.findIndex((c) => c._id === id), 1);
  return delay(null);
}

/* ---------- Newsletter ---------- */
export function subscribe(email) {
  if (db.subscribers.some((s) => s.email === email)) return fail('Email này đã đăng ký rồi');
  db.subscribers.push({ _id: newId(), email, createdAt: new Date().toISOString() });
  return delay(null);
}

export const getSubscribers = () => delay([...db.subscribers].reverse());

export function exportSubscribers() {
  const csv = ['email,createdAt', ...db.subscribers.map((s) => `${s.email},${s.createdAt}`)].join('\n');
  return delay(new Blob([csv], { type: 'text/csv' }));
}

/* ---------- Contacts ---------- */
export function sendContact(data) {
  db.contacts.push({ ...data, _id: newId(), isRead: false, createdAt: new Date().toISOString() });
  return delay(null);
}

export const getContacts = () => delay([...db.contacts].reverse());

export function markContactRead(id) {
  const contact = db.contacts.find((c) => c._id === id);
  contact.isRead = true;
  return delay(contact);
}

/* ---------- Users ---------- */
export function getAuthor(username) {
  const user = db.users.find((u) => u.username === username);
  return user ? delay(publicUser(user)) : fail('Không tìm thấy tác giả');
}

export function updateMe(data) {
  const user = currentUser();
  Object.assign(user, data);
  return delay(publicUser(user));
}

export function changePassword({ currentPassword, newPassword }) {
  const user = currentUser();
  if (user.password !== currentPassword) return fail('Mật khẩu hiện tại không đúng');
  user.password = newPassword;
  return delay(null);
}

export const getUsers = () => delay(db.users.map(publicUser));

export function updateUserRole(id, role) {
  const user = db.users.find((u) => u._id === id);
  user.role = role;
  return delay(publicUser(user));
}

export function deleteUser(id) {
  db.users.splice(db.users.findIndex((u) => u._id === id), 1);
  return delay(null);
}

/* ---------- Stats ---------- */
export function getStats() {
  const viewsByDay = Array.from({ length: 30 }, (_, i) => {
    const date = new Date(Date.now() - (29 - i) * 86400000);
    return { date: date.toISOString().slice(0, 10), views: 2200 + Math.round(Math.sin(i / 3) * 700 + i * 45) };
  });
  return delay({
    totals: {
      posts: published().length,
      drafts: db.posts.length - published().length,
      views: db.posts.reduce((sum, p) => sum + p.views, 0),
      subscribers: db.subscribers.length,
      comments: db.comments.length,
      unreadContacts: db.contacts.filter((c) => !c.isRead).length,
    },
    topPosts: [...published()].sort((a, b) => b.views - a.views).slice(0, 5).map(populate),
    viewsByDay,
  });
}

export function getMyStats() {
  const user = currentUser();
  const mine = db.posts
    .filter((p) => p.author === user?._id)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .map((p) => ({
      ...p,
      content: undefined,
      category: db.categories.find((c) => c._id === p.category),
      likes: p.likes.length,
      comments: db.comments.filter((c) => c.post === p._id).length,
    }));
  return delay({ posts: mine });
}

/* ---------- Viết bài bằng AI (giả lập, không gọi Groq) ---------- */
export function generateAiPost({ topic, category }) {
  const title = `${topic.charAt(0).toUpperCase()}${topic.slice(1)}: hướng dẫn từ A đến Z`;
  return delay({
    post: {
      title,
      slug: slugify(title),
      excerpt: `Bài viết mẫu (chế độ dữ liệu giả) về "${topic}". Bật API thật để AI viết nội dung.`,
      content: `<p>Bạn đã bao giờ tự hỏi vì sao chiến dịch về <strong>${topic}</strong> của đối thủ luôn hiệu quả hơn?</p>`
        + '<h2>1. Hiểu đúng vấn đề</h2><p>Đây là nội dung giả lập để xem trước giao diện.</p>'
        + '<h2>2. Các bước triển khai</h2><ul><li>Xác định mục tiêu</li><li>Chọn kênh phù hợp</li><li>Đo lường và tối ưu</li></ul>'
        + '<h2>3. Kết luận</h2><p>Hãy bắt đầu từ những bước nhỏ và đo lường thường xuyên.</p>',
      coverImage: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=1200',
      category,
      tags: ['marketing', 'huong-dan'],
      seo: { metaTitle: title.slice(0, 60), metaDesc: `Hướng dẫn chi tiết về ${topic}.`, ogImage: '' },
      cta: { text: 'Nhận tư vấn chiến lược miễn phí', link: '/contact' },
    },
    imagePrompt: `${topic}, digital marketing concept`,
    sources: [],
    warnings: ['Đang chạy chế độ dữ liệu giả (VITE_USE_MOCK=true): bài viết là mẫu cố định, không gọi AI.'],
  }, 1200);
}

export const regenerateAiCover = () => delay({ coverImage: `https://picsum.photos/seed/${newId()}/1200/630` }, 800);
