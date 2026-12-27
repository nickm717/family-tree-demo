import { defineConfig } from 'vite';
import { PAGE } from './src/family/page.js';
import { familyPage } from './scripts/lib/page.mjs';

export default defineConfig({
  root: 'src',
  publicDir: '../public',
  plugins: [familyPage(PAGE)],
  build: { outDir: '../dist', emptyOutDir: true },
});
