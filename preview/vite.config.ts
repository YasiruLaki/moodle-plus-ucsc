import { resolve } from 'node:path';
import { defineConfig } from 'vite';

const root = resolve(__dirname, '..');

/**
 * Preview gallery: renders the saved UGVLE fixtures with the real theme stylesheets, so the
 * new look can be checked without logging in or loading the extension.
 */
export default defineConfig({
  root,
  publicDir: resolve(root, 'public'),
  resolve: {
    alias: { '@': root },
  },
  oxc: {
    jsx: { runtime: 'automatic', importSource: 'preact' },
  },
  server: {
    port: 5180,
    open: '/preview/',
  },
});
