import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import handlebars from 'vite-plugin-handlebars';

export default defineConfig({
  root: 'website',
  plugins: [
    handlebars({
      partialDirectory: fileURLToPath(
        new URL('./website/partials', import.meta.url),
      ),
    }),
  ],
  base: process.env.BASE_URL ?? '/myki/',
  publicDir: 'public',
  build: {
    outDir: 'dist',
    emptyOutDir: true,
  },
});
