import api, { USE_MOCK } from './api.js';
import * as mock from './mock/mockApi.js';

export const sendContact = (data) => (USE_MOCK ? mock.sendContact(data) : api.post('/contacts', data));
export const getContacts = () => (USE_MOCK ? mock.getContacts() : api.get('/contacts'));
export const markContactRead = (id) => (USE_MOCK ? mock.markContactRead(id) : api.patch(`/contacts/${id}`, { isRead: true }));
