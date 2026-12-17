import api, { USE_MOCK } from './api.js';

// Trả về URL ảnh. Mock: đọc file thành data URL để xem trước.
export async function uploadImage(file) {
  if (USE_MOCK) {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.readAsDataURL(file);
    });
  }
  const form = new FormData();
  form.append('image', file);
  const data = await api.post('/upload', form);
  return data.url;
}
