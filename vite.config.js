import { defineConfig } from 'vite';

// base relativa: el sitio funciona en la subruta de GitHub Pages sin configurarla.
export default defineConfig({
  base: './',
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    // MapLibre ocupa ~1,1 MB por sí solo; va en un chunk propio para que el
    // navegador lo mantenga en caché aunque cambie el código de la aplicación.
    chunkSizeWarningLimit: 1100,
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [{ name: 'maplibre', test: /node_modules[\/]maplibre-gl/ }]
        }
      }
    }
  }
});
