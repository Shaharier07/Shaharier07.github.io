/** Builds the resume PDF and the link preview image from the data files. Run it again after editing them. */
import { chromium } from '@playwright/test';
import { mkdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { about } from '../src/data/about.ts';
import { education, publications } from '../src/data/education.ts';
import { jobs } from '../src/data/experience.ts';
import { projects } from '../src/data/projects.ts';
import { site } from '../src/data/site.ts';
import { skillGroups } from '../src/data/skills.ts';
import { phoneLink } from '../src/utils/phoneLink.ts';

const root = path.resolve(import.meta.dirname, '..');
const font = await readFile(path.join(root, 'node_modules/@fontsource-variable/archivo/files/archivo-latin-wdth-normal.woff2'));
const fontFace = `@font-face{font-family:Archivo;src:url(data:font/woff2;base64,${font.toString('base64')});font-weight:100 900;font-stretch:62% 125%}`;
const e = (s: string) => s.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]!);
const list = (items: string[]) => `<ul>${items.map((i) => `<li>${e(i)}</li>`).join('')}</ul>`;
const short = (url: string) => url.replace(/^https:\/\/(www\.)?/, '');

// A link that stands out as a button leads to a live system, not to something to read, so the resume leaves it out.
const resume = `<!doctype html><html lang="en"><head><title>${e(site.name)}, ${e(site.role)}</title><style>${fontFace}
@page{size:A4;margin:14mm 16mm}*{box-sizing:border-box;margin:0}body{font:10.2pt/1.45 Archivo,sans-serif;word-spacing:.08em;color:#0a0e13}
h1{font-size:24pt;font-stretch:112%;line-height:1.1}h2{font-size:12.5pt;font-stretch:112%;color:#0a4a80;border-bottom:1.2pt solid #0a4a80;margin:13pt 0 6pt;padding-bottom:2pt;break-after:avoid}
h3{font-size:10.8pt;break-after:avoid}ul{padding-left:12pt}li{margin:1.5pt 0}a{color:#0a4a80}.role{font-size:12pt;font-weight:600;margin:2pt 0 4pt}
.two{columns:2;column-gap:18pt}.item{break-inside:avoid;margin-bottom:7pt}.quiet{color:#434c58}dl{display:grid;grid-template-columns:42mm 1fr;gap:4pt 8pt}dt{font-weight:700}dd{margin:0}
</style></head><body>
<h1>${e(site.name)}</h1><p class="role">${e(site.positioning)}</p>
<p><a href="mailto:${site.email}">${site.email}</a> &nbsp; ${site.phone ? `<a href="${phoneLink(site.phone)}">${e(site.phone)}</a> &nbsp; ` : ''}<a href="${site.linkedin}">${short(site.linkedin)}</a> &nbsp; <a href="${site.github}">${short(site.github)}</a> &nbsp; ${e(site.location)}</p>
<h2>Summary</h2><p>${e(site.supporting)} ${e(about.topics[0].text)}</p>
<h2>Experience</h2>${jobs.map((j) => `<div class="item"><h3>${e([j.role, j.company].filter(Boolean).join(', '))}</h3><p class="quiet">${e([j.dates, j.experience].filter(Boolean).join(', '))}</p>${j.duties.length > 6 ? list(j.duties).replace('<ul>', '<ul class="two">') : list(j.duties)}</div>`).join('')}
<h2>Education</h2>${education.map((d) => `<div class="item"><h3>${e(d.degree)}</h3><p class="quiet">${e(`${d.school}, ${d.dates}`)}</p></div>`).join('')}
<h2>Publication</h2>${publications.map((p) => `<div class="item"><h3>${e(p.title)}</h3><p class="quiet">${e(`${p.role}. ${p.venue}, ${p.year}.`)} <a href="https://doi.org/${p.doi}">doi.org/${p.doi}</a></p></div>`).join('')}
<h2>Skills</h2><dl>${skillGroups.map((g) => `<dt>${e(g.name)}</dt><dd>${e(g.skills.join(', '))}</dd>`).join('')}</dl>
<h2>Projects</h2>${projects.map((p) => `<div class="item"><h3>${e(p.title)}${p.status || p.period ? ` <span class="quiet" style="font-weight:400">(${e([p.status, p.period].filter(Boolean).join(', '))})</span>` : ''}</h3><p>${e(p.summary)}</p><p class="quiet">${[e(p.technologies.join(', ')), ...p.links.filter((r) => !r.button).map((r) => `<a href="${r.href}">${short(r.href).replace(/\/$/, '')}</a>`)].filter(Boolean).join(', ')}</p></div>`).join('')}
</body></html>`;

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
