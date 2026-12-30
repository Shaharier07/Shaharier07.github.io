/**
 * The resume as one HTML page, which scripts/make-assets.ts prints to PDF. All facts come from src/data.
 * Applicant systems read a PDF in the order in which the browser drew it, and it draws elements with a CSS
 * "position" last. So only empty elements may have one here, never an element with text.
 */
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { about } from '../src/data/about.ts';
import { agentCount, aiWorkflow } from '../src/data/ai.ts';
import { frameworkLayers } from '../src/data/automation.ts';
import { education, publications } from '../src/data/education.ts';
import { jobs } from '../src/data/experience.ts';
import { footer } from '../src/data/footer.ts';
import { releaseStages } from '../src/data/leadership.ts';
import { projects, skillCount, type Project } from '../src/data/projects.ts';
import { experience, site } from '../src/data/site.ts';
import { skillGroups } from '../src/data/skills.ts';
import { phoneLink } from '../src/utils/phoneLink.ts';

const e = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
const short = (url: string) => url.replace(/^https:\/\/(www\.)?/, '').replace(/\/$/, '');
const link = (href: string, text = short(href)) => `<a href="${e(href)}">${e(text)}</a>`;

/** Versions of the site's font with a fixed weight and width. A PDF turns the text of a variable font into drawings. */
const fonts = await Promise.all(([
  ['Archivo', 400, 'Text-Regular'], ['Archivo', 600, 'Text-SemiBold'], ['Archivo', 700, 'Text-Bold'], ['Archivo Wide', 700, 'Wide-Bold'],
] as const).map(async ([family, weight, file]) => {
  const data = await readFile(path.join(import.meta.dirname, 'fonts', `Archivo${file}.woff2`));
  return `@font-face{font-family:'${family}';font-weight:${weight};src:url(data:font/woff2;base64,${data.toString('base64')})}`;
}));

const icons = {
  mail: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6.500L2 7"/>',
  phone: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.900.7 2.8a2 2 0 0 1-.5 2.100L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.800.6 2.800.7a2 2 0 0 1 1.7 2Z"/>',
  pin: '<path d="M20 10c0 5-8 12-8 12s-8-7-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
  globe: '<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15 15 0 0 1 0 20 15 15 0 0 1 0-20Z"/>',
  linkedin: '<path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4V9h4v1.500A6 6 0 0 1 16 8ZM2 9h4v12H2z"/><circle cx="4" cy="4" r="2"/>',
  github: '<path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.500.1-1.25-.27-2.48-1-3.500.28-1.150.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.500A5.4 5.4 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.050-.85 1.65-.17.6-.22 1.23-.15 1.85v4M9 18c-4.51 2-5-2-7-2"/>',
};
const contact = (icon: keyof typeof icons, text: string) =>
  `<li><svg viewBox="0 0 24 24" aria-hidden="true">${icons[icon]}</svg>${text}</li>`;

const section = (title: string, body: string, note = '') => `<section><h2><span>${e(title)}</span>${note && `<b>${e(note)}</b>`}</h2>${body}</section>`;
const row = (label: string, text: string) => `<div class="row"><h3>${e(label)}</h3><p>${e(text)}</p></div>`;
const when = (dates?: string | null) => `<p class="when">${e(dates ?? '')}</p>`;
const group = (name: string) => skillGroups.find((g) => g.name === name)!;
const skills = (...names: string[]) => names.map((name) => row(name, group(name).skills.join(', '))).join('');

const layer = (name: string) => frameworkLayers.find((l) => l.layer === name)!;
const automation = `${['Web', 'Mobile', 'API'].map((name, i) => `${i === 1 ? name.toLowerCase() : name} tests with ${layer(name).tool} (${layer(name).runs})`).join(', ')}. ${layer('Scenarios').tool} scenarios and ${layer('Reports').tool} reports.`;

/** Links to pages to read. One that stands out as a button on the site leads to a live system, so the resume leaves it out. */
const projectLinks = (p: Project) => p.links.filter((l) => !l.button).map((l) => link(l.href)).join(' ');
const project = (p: Project) => `<article class="row">${when(p.period?.replace(/^6amTech, f/, 'F').replace(/^6amTech, /, '') ?? p.status)}<div><h3>${e(p.title)}</h3><p>${e(p.summary)}</p>${
  p.illustration === 'marketplace' ? `<p><strong>${e(p.scopeTitle ?? 'Testing scope')}:</strong> ${e(p.scope.map((s) => s.replace(/ Testing$/, '')).join(', '))}</p>` : ''
}<p class="quiet">${p.technologies.length ? `<span>${e(p.technologies.join(', '))}</span> ` : ''}${projectLinks(p)}</p></div></article>`;

/** The strengths a recruiter should see first, right under the name. */
const strengths = ['AI-Driven Testing', 'Test Automation', 'Manual Testing', 'API Testing', 'Quality Engineering', 'Regression Testing', 'SQA Leadership'];

const groups = {
  core: ['Manual testing', 'SQA management'],
  technical: ['Automation testing', 'API testing', 'Development and version control'],
  ai: ['AI-driven testing'],
};
// A new group of skills must not get lost.
for (const { name } of skillGroups) if (!Object.values(groups).flat().includes(name)) groups.technical.push(name);

export const resume = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${e(site.name)}, ${e(site.role)}, resume</title><style>${fonts.join('')}
@page{size:A4;margin:12mm 14mm 14mm;@bottom-left{content:"${e(site.name)}, ${e(site.role)}, page " counter(page) " of " counter(pages);font:7.5pt Archivo;color:#5b6572}}
:root{--ink:#0a0e13;--blue:#0a4a80;--copper:#a8481f;--quiet:#4a5461;--line:#cbd6e2;--rail:34mm;--gap:6mm}
*{box-sizing:border-box;margin:0;padding:0}
body{font:9pt/1.41 Archivo,sans-serif;color:var(--ink);-webkit-print-color-adjust:exact}
a{color:var(--blue);text-decoration:none}ul{list-style:none}strong{font-weight:600}
header{padding-bottom:4mm}
h1{font:700 26pt/1.050 'Archivo Wide',sans-serif;letter-spacing:-.012em}
.title{font-size:12pt;line-height:1.3;font-weight:700;color:var(--blue);margin-top:1.8mm}
.areas{font-weight:600;color:var(--quiet);margin-top:.6mm}
.contact{display:grid;grid-template-columns:auto auto auto;justify-content:space-between;gap:1.2mm 8mm;margin-top:3.6mm;padding:2.2mm 0;border:solid var(--line);border-width:.25mm 0}
.contact li{display:flex;align-items:center;gap:2mm}
.contact svg{width:3.3mm;height:3.3mm;flex:none;fill:none;stroke:var(--copper);stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
section{margin-top:4mm}header+section{margin-top:0}
h2{display:flex;align-items:center;gap:3mm;font:700 11.5pt/1.2 'Archivo Wide',sans-serif;color:var(--blue);margin-bottom:1.7mm;break-after:avoid}
h2::after{content:'';flex:1;height:.25mm;background:var(--line)}h2 b{order:1;font:700 9.3pt Archivo;color:var(--copper)}
h3{font-size:inherit;font-weight:700}
.row{display:grid;grid-template-columns:var(--rail) 1fr;column-gap:var(--gap);align-items:baseline;break-inside:avoid}
.row+.row{margin-top:1.1mm}
.row>h3,.when{font-size:8.6pt;font-weight:600;color:var(--quiet)}
article h3{font-size:10pt}article.row+article.row{margin-top:2.3mm}
.quiet{display:flex;flex-wrap:wrap;column-gap:4mm;font-size:8.6pt;color:var(--quiet)}
.job{grid-template-columns:var(--rail) var(--gap) 1fr;column-gap:0}
.mark{position:relative;align-self:stretch}.mark::before,.mark::after{content:'';position:absolute;left:50%;transform:translateX(-1mm)}
.mark::before{width:.35mm;margin-left:-.175mm;top:2.3mm;bottom:-5mm;background:var(--line)}.job:last-child .mark::before{content:none}
.mark::after{width:2.2mm;height:2.2mm;margin-left:-1.1mm;top:1.5mm;border-radius:50%;background:#fff;border:.4mm solid var(--blue)}
.job[data-now] .mark::after{background:var(--copper);border-color:var(--copper)}
.job li{padding-left:3.4mm;margin-bottom:.2mm;break-inside:avoid}.job .two{columns:2;column-gap:6mm}
.job li::before{content:'';float:left;margin:.52em 0 0 -3.4mm;width:1.1mm;height:1.1mm;border-radius:50%;background:var(--copper)}
</style></head><body>
<header><h1>${e(site.name)}</h1><p class="title">${e(footer.title)}</p><p class="areas">${e(strengths.join(', '))}</p>
<ul class="contact">${[
  contact('mail', link(`mailto:${site.email}`, site.email)),
  site.phone && contact('phone', link(phoneLink(site.phone), site.phone)),
  contact('pin', e(site.location)),
  contact('linkedin', link(site.linkedin)),
  contact('github', link(site.github)),
  contact('globe', link(site.url)),
].filter(Boolean).join('')}</ul></header>
${section('Professional summary', `<p>${e(site.supporting)} ${e(about.topics[0].text)}</p>`)}
${section('Core SQA expertise', row('SQA leadership', releaseStages.flatMap((s) => s.items.map((i) => i.name)).join(', ')) + skills(...groups.core))}
${section('Professional work experience', jobs.map((j) => `<article class="row job"${j.current ? ' data-now' : ''}>${when(j.dates)}<span class="mark"></span><div><h3>${e([j.role, j.company].filter(Boolean).join(', '))}</h3><ul${j.duties.length > 6 ? ' class="two"' : ''}>${j.duties.map((d) => `<li>${e(d)}</li>`).join('')}</ul></div></article>`).join(''), experience)}
${section('Technical skills', skills(...groups.technical))}
${section('AI-driven testing and automation expertise', skills(...groups.ai)
  + row('AI QA agents', `${agentCount} agents and ${skillCount} reusable skills for Claude Code, led by one coordinator.`)
  + row('AI testing workflow', aiWorkflow.map((s) => s.name).join(', '))
  + row('Test automation', automation))}
${section('Professional projects', projects.map(project).join(''))}
${section('Education', education.map((d) => `<article class="row">${when(d.dates)}<div><h3>${e(d.degree)}</h3><p>${e(d.school)}</p></div></article>`).join(''))}
${section('Publication', publications.map((p) => `<article class="row">${when(p.year)}<div><h3>${e(p.title)}</h3><p>${e(`${p.role}. ${p.venue}.`)} ${link(`https://doi.org/${p.doi}`)}</p></div></article>`).join(''))}
</body></html>`;
