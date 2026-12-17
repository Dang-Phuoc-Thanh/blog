import api, { USE_MOCK } from './api.js';
import * as mock from './mock/mockApi.js';

export const subscribe = (email) => (USE_MOCK ? mock.subscribe(email) : api.post('/subscribers', { email }));
export const getSubscribers = () => (USE_MOCK ? mock.getSubscribers() : api.get('/subscribers'));
export const exportSubscribers = () => (USE_MOCK ? mock.exportSubscribers() : api.get('/subscribers/export', { responseType: 'blob' }));
