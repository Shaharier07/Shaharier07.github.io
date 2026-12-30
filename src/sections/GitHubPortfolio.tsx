import { useState } from 'react';
import { ExternalLink } from '../components/ExternalLink';
import { Section } from '../components/Section';
import { Segmented } from '../components/Segmented';
import { repoNotes } from '../data/repositories';
import { site } from '../data/site';
import { useGitHubRepos } from '../hooks/useGitHubRepos';
import { formatDate } from '../utils/formatDate';

const order = Object.keys(repoNotes);
const notProgramming = ['HTML', 'CSS', 'Jupyter Notebook'];
const rank = (name: string) => (order.includes(name) ? order.indexOf(name) : order.length);

export function GitHubPortfolio() {
  const { repos, live, savedAt } = useGitHubRepos();
  const [view, setView] = useState<'testing' | 'all'>('testing');
  const sorted = repos.toSorted((a, b) => rank(a.name) - rank(b.name));
  const shown = view === 'all' ? sorted : sorted.filter((r) => repoNotes[r.name]?.testing);
  const languages = [...new Set(repos.map((r) => r.language))].filter((l) => l && !notProgramming.includes(l));

  return (
    <Section id="github" title="GitHub portfolio" lead={<>Public work, from test suites to university projects. <ExternalLink href={site.github}>{`@${site.githubUser}`}</ExternalLink></>}>
      <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-5">
        <Segmented legend="Show" value={view} onChange={setView} options={[{ value: 'testing', label: 'Testing work' }, { value: 'all', label: `All ${repos.length} repositories` }]} />
        <p className="text-muted">Languages used: {languages.join(', ')}</p>
      </div>
      <ul className="glass mt-8 rounded-2xl px-6 sm:px-9">
        {shown.map((r) => (
          <li key={r.name} className="grid gap-x-8 gap-y-1 border-t border-line py-4 first:border-t-0 md:grid-cols-[1.1fr_1.5fr_7rem_8.5rem] md:items-baseline">
            <h3 className="min-w-0 text-lg leading-snug wrap-anywhere font-stretch-normal"><ExternalLink href={r.html_url}>{r.name}</ExternalLink></h3>
            <p>{repoNotes[r.name]?.about ?? r.description?.trim() ?? 'No description on GitHub'}</p>
            <p className="text-muted">{r.language ?? 'Documents'}</p>
            <p className="text-muted md:text-right">{formatDate(r.pushed_at)}</p>
          </li>
        ))}
      </ul>
      <p className="mt-4 text-[0.9375rem] text-muted" data-testid="github-source">
        {live ? 'Live from GitHub. Dates show the last update.' : `Saved copy from ${formatDate(savedAt)}. Dates show the last update.`}
      </p>
    </Section>
  );
}
