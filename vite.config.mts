import { setTimeout as delay } from 'node:timers/promises';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const apiOrigin = `http://127.0.0.1:${process.env.PORT ?? 3001}`;

export default defineConfig({
  root: 'client',
  plugins: [
    react(),
    {
      name: 'wait-for-dev-api',
      apply: 'serve',
      async configureServer() {
        const deadline = Date.now() + 30_000;
        while (Date.now() < deadline) {
          const response = await fetch(apiOrigin + '/api/health', {
            signal: AbortSignal.timeout(500),
          }).catch(() => undefined);
          if (response) {
            const body = await response.json().catch(() => undefined);
            if (response.ok && body?.status === 'ok') return;
          }
          await delay(200);
        }
        throw new Error(`API가 준비되지 않았어요. ${apiOrigin}/api/health와 API 서버 로그를 확인해 주세요.`);
      },
    },
  ],
  server: {
    host: 'localhost',
    proxy: { '/api': apiOrigin },
  },
  build: { outDir: '../dist/client', emptyOutDir: true },
});
