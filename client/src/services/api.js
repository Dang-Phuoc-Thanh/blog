import axios from 'axios';

export const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true';
export const TOKEN_KEY = 'mp_token';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Server trả về { success, data, message } -> chỉ lấy data; lỗi -> ném Error có message tiếng Việt
api.interceptors.response.use(
  (res) => (res.config.responseType === 'blob' ? res.data : res.data.data),
  (err) => {
    const message = err.response?.data?.message || 'Không kết nối được máy chủ';
    return Promise.reject(new Error(message));
  },
);

export default api;
