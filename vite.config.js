import { resolve } from 'node:path';
import { defineConfig } from 'vite';

export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        main: resolve(import.meta.dirname, 'index.html'),
        preview: resolve(import.meta.dirname, 'preview.html'),
        entrance: resolve(import.meta.dirname, 'entrance.html'),
        play: resolve(import.meta.dirname, 'play.html')
      }
    }
  }
});
