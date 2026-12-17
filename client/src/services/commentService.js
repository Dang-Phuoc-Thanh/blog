import api, { USE_MOCK } from './api.js';
import * as mock from './mock/mockApi.js';

export const getCommentsByPost = (postId) => (USE_MOCK ? mock.getCommentsByPost(postId) : api.get(`/posts/${postId}/comments`));
export const addComment = (postId, content) => (USE_MOCK ? mock.addComment(postId, content) : api.post(`/posts/${postId}/comments`, { content }));
export const getAllComments = () => (USE_MOCK ? mock.getAllComments() : api.get('/comments'));
export const deleteComment = (id) => (USE_MOCK ? mock.deleteComment(id) : api.delete(`/comments/${id}`));
