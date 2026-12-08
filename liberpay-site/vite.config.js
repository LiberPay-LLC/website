import { defineConfig } from 'vite';
import { resolve } from 'node:path';

export default defineConfig({
  base: `${(process.env.VITE_BASE_PATH || '/').replace(/\/$/, '')}/test-site/`,
  server: {
    proxy: { '/api': 'http://localhost:10006' },
  },
  build: {
    chunkSizeWarningLimit: 900,
    rollupOptions: {
      input: {
        main: resolve(import.meta.dirname, 'index.html'),
        privacy: resolve(import.meta.dirname, 'privacy-policy/index.html'),
      },
    },
  },
});
