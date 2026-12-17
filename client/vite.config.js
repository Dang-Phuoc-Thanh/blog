import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    // Ảnh upload được lưu dạng "/uploads/abc.png" (đường dẫn tương đối).
    // Khi dev, chuyển tiếp các request này sang server Express.
    proxy: {
      '/uploads': 'http://localhost:5000',
    },
  },
});
