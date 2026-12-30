import { existsSync, readFileSync } from 'node:fs';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv, type Plugin } from 'vite';
import { headTags } from './src/seo.ts';

/** Shows the real title and description while developing. The build adds them page by page in scripts/prerender.ts. */
const devHead = (siteUrl?: string): Plugin => ({
  name: 'dev-head',
  apply: 'serve',
  transformIndexHtml: (html) => html.replace('<!--seo--><!--/seo-->', () => headTags('/', siteUrl)),
});

/** Makes `npm run preview` answer unknown addresses with 404.html, as real hosts do. */
const previewNotFound = (base: string): Plugin => ({
  name: 'preview-not-found',
  configurePreviewServer(server) {
    server.middlewares.use((req, res, next) => {
      const path = `/${(req.url ?? '/').split(/[?#]/)[0].slice(base.length)}`.replace(/\/+$/, '');
      if (/\.\w+$/.test(path) || existsSync(`dist${path}/index.html`)) return next();
      res.writeHead(404, { 'Content-Type': 'text/html' }).end(readFileSync('dist/404.html'));
    });
  },
});

export default defineConfig(({ mode, isPreview }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_');
  const base = env.VITE_BASE || '/';
  return {
    base,
    appType: isPreview ? 'mpa' : 'spa',
    plugins: [react(), tailwindcss(), devHead(env.VITE_SITE_URL), previewNotFound(base)],
  };
});
