/** Writes a complete HTML file for every page, so search engines and slow connections get content at once. */
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { loadEnv } from 'vite';

const siteUrl = (loadEnv('production', process.cwd(), 'VITE_').VITE_SITE_URL ?? '').replace(/\/+$/, '');
const server = path.resolve('.ssr/entry-server.js');
const { render, headTags, routes } = await import(pathToFileURL(server).href);
const template = await readFile('dist/index.html', 'utf8');

const page = (route: string) =>
  template
    .replace('<!--seo--><!--/seo-->', () => headTags(route, siteUrl))
    .replace('<div id="root"></div>', () => `<div id="root">${render(route)}</div>`);

for (const route of routes as string[]) {
  const file = path.join('dist', route, 'index.html');
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, page(route));
  // Also as <page>.html, so hosts answer with and without a trailing slash.
  if (route !== '/') await writeFile(`dist${route}.html`, page(route));
}
await writeFile('dist/404.html', page('/404'));

if (siteUrl) {
  const urls = (routes as string[]).map((r) => `  <url><loc>${siteUrl}${r}</loc></url>`).join('\n');
  await writeFile('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`);
}
await writeFile('dist/robots.txt', `User-agent: *\nAllow: /\n${siteUrl ? `Sitemap: ${siteUrl}/sitemap.xml\n` : ''}`);
await rm('.ssr', { recursive: true });
console.log(`Wrote ${routes.length} pages and 404.html.`);
if (!siteUrl) console.warn('VITE_SITE_URL is not set, so link previews have no image and there is no sitemap. See README.md.');
