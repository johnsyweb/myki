import { defineConfig } from 'vite';

export default defineConfig({
  root: 'website',
  base: process.env.BASE_URL ?? '/myki/',
  publicDir: 'public',
  build: {
    outDir: 'dist',
    emptyOutDir: true,
  },
});
