import api, { USE_MOCK } from './api.js';
import * as mock from './mock/mockApi.js';

export const getAuthor = (username) => (USE_MOCK ? mock.getAuthor(username) : api.get(`/users/${username}`));
export const updateMe = (data) => (USE_MOCK ? mock.updateMe(data) : api.put('/users/me', data));
export const changePassword = (data) => (USE_MOCK ? mock.changePassword(data) : api.put('/users/me/password', data));
export const getUsers = () => (USE_MOCK ? mock.getUsers() : api.get('/users'));
export const updateUserRole = (id, role) => (USE_MOCK ? mock.updateUserRole(id, role) : api.patch(`/users/${id}`, { role }));
export const deleteUser = (id) => (USE_MOCK ? mock.deleteUser(id) : api.delete(`/users/${id}`));
