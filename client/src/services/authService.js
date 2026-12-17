import api, { USE_MOCK } from './api.js';
import * as mock from './mock/mockApi.js';

export const login = (payload) => (USE_MOCK ? mock.login(payload) : api.post('/auth/login', payload));
export const register = (payload) => (USE_MOCK ? mock.register(payload) : api.post('/auth/register', payload));
export const getMe = () => (USE_MOCK ? mock.getMe() : api.get('/auth/me'));
