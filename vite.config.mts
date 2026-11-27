import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  root: 'client',
  plugins: [react()],
  server: {
    host: 'localhost',
    proxy: { '/api': 'http://localhost:3001' },
  },
  build: { outDir: '../dist/client', emptyOutDir: true },
});
