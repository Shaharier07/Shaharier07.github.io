/** Saves the public repository list, which the site shows until (or if) the live request fails. */
import { writeFile } from 'node:fs/promises';
import { site } from '../src/data/site.ts';

const res = await fetch(`https://api.github.com/users/${site.githubUser}/repos?per_page=100&sort=pushed`);
if (!res.ok) throw new Error(`GitHub answered ${res.status}. The saved list was not changed.`);
const repos = ((await res.json()) as Record<string, unknown>[])
  .filter((r) => !r.fork && r.name !== site.githubUser)
  .map(({ name, html_url, description, language, pushed_at }) => ({ name, html_url, description, language, pushed_at }));
await writeFile(
  new URL('../src/data/github.json', import.meta.url),
  JSON.stringify({ savedAt: new Date().toISOString().slice(0, 10), repos }, null, 2) + '\n',
);
console.log(`Saved ${repos.length} repositories.`);
