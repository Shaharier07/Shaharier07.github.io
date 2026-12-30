/** Builds the resume PDF and the link preview image from the data files. Run it again after editing them. */
import { chromium } from '@playwright/test';
import { mkdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { site } from '../src/data/site.ts';
import { resume } from './resume.ts';

const root = path.resolve(import.meta.dirname, '..');
const font = await readFile(path.join(root, 'node_modules/@fontsource-variable/archivo/files/archivo-latin-wdth-normal.woff2'));
const fontFace = `@font-face{font-family:Archivo;src:url(data:font/woff2;base64,${font.toString('base64')});font-weight:100 900;font-stretch:62% 125%}`;
const e = (s: string) => s.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]!);
const preview = `<!doctype html><style>${fontFace}*{margin:0}body{width:1200px;height:630px;background:radial-gradient(760px 560px at 92% 0%,rgb(74 128 184/.55),transparent 70%),radial-gradient(700px 480px at 0% 110%,rgb(196 112 58/.42),transparent 70%),#000;color:#f6f8fb;font-family:Archivo;padding:72px 76px;box-sizing:border-box;display:flex;flex-direction:column}
h1{font-size:62px;line-height:1.08;font-stretch:112%;letter-spacing:-.015em;text-wrap:balance}p{font-size:32px}.name{font-weight:700;font-stretch:112%;font-size:36px}.role{color:#b9c0ca;margin:4px 0 auto}.tick{position:absolute;right:76px;top:72px}</style>
<svg class="tick" width="84" height="84" viewBox="0 0 32 32"><path d="m4 17 8 8L28 7" fill="none" stroke="#bfe0ff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>
<p class="name">${e(site.name)}</p><p class="role">${e(site.role)}, ${e(site.location)}</p><h1>${e(site.headline)}</h1>`;

const out = path.join(root, 'public', site.resumeFile);
await mkdir(path.dirname(out), { recursive: true });
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  await page.setContent(resume);
  await page.evaluate(() => document.fonts.ready);
  await page.pdf({ path: out, preferCSSPageSize: true, tagged: true });
  await page.setContent(preview);
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: path.join(root, 'public/og.png') });
} finally {
  await browser.close();
}
console.log(`Wrote public/${site.resumeFile} and public/og.png.`);
