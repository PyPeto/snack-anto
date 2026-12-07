import { defineConfig } from 'vite';

// En GitHub Pages el sitio vive en /snack-anto/; en desarrollo local, en la raíz.
export default defineConfig(({ command, isPreview }) => ({
  base: command === 'build' || isPreview ? '/snack-anto/' : '/',
}));
