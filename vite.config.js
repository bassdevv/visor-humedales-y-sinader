import { defineConfig } from 'vite';

// base relativa: el sitio funciona en la subruta de GitHub Pages sin configurarla.
export default defineConfig({
  base: './',
  build: {
    outDir: 'dist',
    emptyOutDir: true
  }
});
