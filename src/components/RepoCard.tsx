import type { CSSProperties } from 'react';
import { repoNotes } from '../data/repositories';
import { useGitHubRepos } from '../hooks/useGitHubRepos';
import { formatDate } from '../utils/formatDate';
import { ExternalLink } from './ExternalLink';

/** One repository, with its language and last update taken from GitHub. The small drawing is a piece of the system in the GitHub section. */
export function RepoCard({ name }: { name: string }) {
  const repo = useGitHubRepos().repos.find((r) => r.name === name);
  if (!repo) return null;
  return (
    <article className="glass overflow-clip rounded-2xl p-6">
      <svg viewBox="0 0 200 110" aria-hidden="true" className="repo-orbits">
        {[46, 78, 112].map((r, i) => <ellipse key={r} cx={150} cy={36} rx={r} ry={r * 0.56} pathLength={1} className="draw" style={{ '--i': i * 2 } as CSSProperties} />)}
        <g className="appear" style={{ '--i': 12 } as CSSProperties}><circle cx={82.5} cy={57.800} r={16} className="repo-orbits-glow" /><circle cx={82.500} cy={57.800} r={6} className="repo-orbits-body" /></g>
      </svg>
      <h3 className="relative text-xl font-bold">{repo.name}</h3>
      <p className="relative mt-2 text-muted">{repoNotes[name]?.about ?? repo.description}</p>
      <dl className="relative mt-4 flex flex-wrap gap-x-8 gap-y-2">
        <div><dt className="text-sm text-muted">Main language</dt><dd className="font-semibold">{repo.language ?? 'Documents'}</dd></div>
        <div><dt className="text-sm text-muted">Last update</dt><dd className="font-semibold">{formatDate(repo.pushed_at)}</dd></div>
      </dl>
      <p className="relative mt-5"><ExternalLink href={repo.html_url}>View repository</ExternalLink></p>
    </article>
  );
}
