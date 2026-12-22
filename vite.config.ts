import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

// Matches GitHub Pages repository path: https://vihangarandima.github.io/library-book-lending/
export default defineConfig({
  base: '/library-book-lending/',
  plugins: [react()],
  test: {
    globals: true,
    environment: 'happy-dom',
    setupFiles: './src/setupTests.ts',
    css: true,
  },
});
