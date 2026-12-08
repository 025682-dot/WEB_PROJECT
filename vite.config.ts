import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  base: '/WEB_PROJECT/',
  plugins: [react()]
});
