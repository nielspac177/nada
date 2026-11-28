import { defineConfig } from 'vite';

// A relative base lets the built game run from any GitHub Pages address.
export default defineConfig({
  base: './',
  build: { target: 'es2022' },
});
