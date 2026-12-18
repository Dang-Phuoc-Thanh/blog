import api, { USE_MOCK } from './api.js';
import * as mock from './mock/mockApi.js';

// Tạo bản xem trước bài viết bằng AI (chưa lưu vào CSDL).
// data: { topic, category, hooks[], customHook, tone, length, imageStyle, useSearch }
// Trả { post, imagePrompt, sources[], warnings[] }
export const generateAiPost = (data) => (USE_MOCK ? mock.generateAiPost(data) : api.post('/ai/generate-post', data));

// Tạo lại ảnh bìa khác. Trả { coverImage }
export const regenerateAiCover = (data) => (USE_MOCK ? mock.regenerateAiCover(data) : api.post('/ai/cover', data));
