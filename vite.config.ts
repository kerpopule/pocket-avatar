import { defineConfig } from 'vite';
import fs from 'node:fs';
import { common } from './vite.shared.ts';
/** The 3D avatar is a page of its own without a build: it is served as it is. */
const solid = {
  name: 'solid',
  configureServer(s: { middlewares: { use(f: (q: { url?: string }, r: any, next: () => void) => void): void } }) {
    s.middlewares.use((q, r, next) => {
      const f = decodeURIComponent((q.url ?? '').split('?')[0]).replace(/^\/3d\/$/, '/3d/index.html');
      if (!f.startsWith('/3d/') || f.includes('..') || !fs.existsSync(`.${f}`)) return next();
      const kind = { js: 'text/javascript', mjs: 'text/javascript', css: 'text/css', html: 'text/html', json: 'application/json', wasm: 'application/wasm', webp: 'image/webp', jpg: 'image/jpeg' }[f.split('.').pop()!];
      r.setHeader('Content-Type', kind ?? 'application/octet-stream');
      fs.createReadStream(`.${f}`).pipe(r);
    });
  },
};
// The library: dist/pocket-avatar.js and the files beside it. They find each other wherever you put the folder.
export default defineConfig({
  ...common,
  plugins: [...common.plugins, solid],
  base: './',
  publicDir: false,
  build: {
    target: 'es2022',
    assetsInlineLimit: 0,
    rollupOptions: {
      input: { 'pocket-avatar': 'src/element.ts' },
      preserveEntrySignatures: 'exports-only',
      output: { entryFileNames: '[name].js' },
    },
  },
  server: { open: '/examples/' },
});
