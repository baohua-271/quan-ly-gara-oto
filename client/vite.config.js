import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// Chuyển /api về máy chủ để giao diện và API cùng một địa chỉ, nhờ đó cookie phiên được gửi kèm.
export default defineConfig({
  plugins: [react()],
  server: { proxy: { '/api': 'http://127.0.0.1:5000' } },
});
