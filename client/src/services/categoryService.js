import api, { USE_MOCK } from './api.js';
import * as mock from './mock/mockApi.js';

export const getCategories = () => (USE_MOCK ? mock.getCategories() : api.get('/categories'));
export const createCategory = (data) => (USE_MOCK ? mock.createCategory(data) : api.post('/categories', data));
export const updateCategory = (id, data) => (USE_MOCK ? mock.updateCategory(id, data) : api.put(`/categories/${id}`, data));
export const deleteCategory = (id) => (USE_MOCK ? mock.deleteCategory(id) : api.delete(`/categories/${id}`));
