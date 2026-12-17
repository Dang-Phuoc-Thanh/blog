import api, { USE_MOCK } from './api.js';
import * as mock from './mock/mockApi.js';

export const getStats = () => (USE_MOCK ? mock.getStats() : api.get('/stats'));
export const getMyStats = () => (USE_MOCK ? mock.getMyStats() : api.get('/stats/me'));
