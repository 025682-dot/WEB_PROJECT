import { resolve } from 'node:path';
import { defineConfig } from 'vite';

export default defineConfig({
  base: '/WEB_PROJECT/',
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        catalog: resolve(__dirname, 'catalog.html'),
        contact: resolve(__dirname, 'contact.html')
      }
    }
  }
});
