import { defineConfig } from 'vite';

// En GitHub Pages el sitio vive en /snack-anto/; en local, en la raíz.
export default defineConfig(({ command }) => ({
  base: command === 'build' ? '/snack-anto/' : '/',
}));
