import { projects } from './data/projects.ts';
import { site } from './data/site.ts';

export const routes = ['/', ...projects.map((p) => `/projects/${p.slug}`)];

const escape = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);

const isKnown = (path: string) => routes.includes(path);

export function headFor(pathname: string) {
  const path = pathname.replace(/\/+$/, '') || '/';
  if (path === '/') return { title: site.metaTitle, description: site.metaDescription };
  const project = projects.find((p) => path === `/projects/${p.slug}`);
  if (project) return { title: `${project.title} | ${site.shortName}`, description: project.summary };
  return { title: `Page not found | ${site.shortName}`, description: site.metaDescription };
}

/** The tags search engines and link previews read. Absolute links need VITE_SITE_URL. */
export function headTags(pathname: string, siteUrl = '') {
  const { title, description } = headFor(pathname);
  const url = siteUrl.replace(/\/+$/, '');
  const person = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: site.name,
    jobTitle: site.role,
    ...(site.company && { worksFor: { '@type': 'Organization', name: site.company } }),
    address: { '@type': 'PostalAddress', addressLocality: 'Dhaka', addressCountry: 'BD' },
    knowsAbout: ['AI in Software Testing', 'AI QA Agents', 'Software Quality Assurance', 'Quality Engineering', 'Playwright Automation', 'API Testing'],
    sameAs: [site.linkedin, site.github],
    ...(url && { url }),
    ...(url && site.photo && { image: `${url}/${site.photo}` }),
  };
  return [
    `<title>${escape(title)}</title>`,
    `<meta name="description" content="${escape(description)}">`,
    `<meta name="author" content="${escape(site.name)}">`,
    `<meta property="og:type" content="${pathname === '/' ? 'profile' : 'article'}">`,
    `<meta property="og:title" content="${escape(title)}">`,
    `<meta property="og:description" content="${escape(description)}">`,
    `<meta property="og:site_name" content="${escape(site.shortName)}">`,
    `<meta name="twitter:card" content="summary_large_image">`,
    ...(isKnown(pathname) ? [] : ['<meta name="robots" content="noindex">']),
    ...(url && isKnown(pathname)
      ? [
          `<link rel="canonical" href="${url}${pathname}">`,
          `<meta property="og:url" content="${url}${pathname}">`,
          `<meta property="og:image" content="${url}/og.png">`,
          `<meta property="og:image:alt" content="${escape(`${site.name}, ${site.role}`)}">`,
        ]
      : []),
    ...(pathname === '/' ? [`<script type="application/ld+json">${JSON.stringify(person).replace(/</g, '\\u003c')}</script>`] : []),
  ].join('\n    ');
}
