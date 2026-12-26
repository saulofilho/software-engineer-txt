import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ command, isPreview }) => ({
  // Local: http://localhost:5173/
  // Pages: https://saulofilho.github.io/software-engineer-txt/
  base: command === 'build' || isPreview ? '/software-engineer-txt/' : '/',
  plugins: [react()],
  server: { port: 5173, strictPort: true },
}));
