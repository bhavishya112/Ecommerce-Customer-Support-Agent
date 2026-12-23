import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// The production build is written straight into ../public so FastAPI keeps
// serving public/index.html exactly as before (no change on Render).
export default defineConfig({
  plugins: [react()],
  build: {
    outDir: '../public',
    emptyOutDir: true, // clears public/ before each build (see README)
  },
  server: {
    port: 5173,
    // Local dev only: forward API requests so relative URLs work as in production.
    proxy: {
      '/chat': { target: 'http://127.0.0.1:8001', changeOrigin: true },
      '/auth': { target: 'http://127.0.0.1:8001', changeOrigin: true },
    },
  },
});
