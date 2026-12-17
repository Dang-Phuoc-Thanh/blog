import api, { USE_MOCK } from './api.js';
import * as mock from './mock/mockApi.js';

// params: { page, limit, q, category, tag, sort, author, status }
export const getPosts = (params) => (USE_MOCK ? mock.getPosts(params) : api.get('/posts', { params }));
export const getFeaturedPosts = () => (USE_MOCK ? mock.getFeaturedPosts() : api.get('/posts/featured'));
export const getPopularPosts = () => (USE_MOCK ? mock.getPopularPosts() : api.get('/posts/popular'));
export const getPostBySlug = (slug) => (USE_MOCK ? mock.getPostBySlug(slug) : api.get(`/posts/${slug}`));
export const getPostById = (id) => (USE_MOCK ? mock.getPostById(id) : api.get(`/posts/id/${id}`));
export const createPost = (data) => (USE_MOCK ? mock.createPost(data) : api.post('/posts', data));
export const updatePost = (id, data) => (USE_MOCK ? mock.updatePost(id, data) : api.put(`/posts/${id}`, data));
export const deletePost = (id) => (USE_MOCK ? mock.deletePost(id) : api.delete(`/posts/${id}`));
// Ghi nhận 1 lượt xem. Mỗi bài chỉ tính 1 lần trong một phiên trình duyệt (đóng tab mới reset),
// nên F5 hay React StrictMode gọi 2 lần khi dev cũng không bị đếm trùng.
export function recordView(id) {
  const key = `mp_viewed_${id}`;
  if (sessionStorage.getItem(key)) return Promise.resolve(null);
  sessionStorage.setItem(key, '1');
  return (USE_MOCK ? mock.recordView(id) : api.post(`/posts/${id}/view`)).catch(() => sessionStorage.removeItem(key));
}
export const toggleLike = (id) => (USE_MOCK ? mock.toggleLike(id) : api.post(`/posts/${id}/like`));
export const getTags = () => (USE_MOCK ? mock.getTags() : api.get('/posts/tags'));
