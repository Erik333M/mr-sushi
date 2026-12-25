import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';

export default defineConfig({
  plugins: [react()],
  server: { port: 5180, strictPort: true },
  // Only index.html is built. The earlier designs, option-1.html and option-2.html, open with `npm run dev`.
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
});
