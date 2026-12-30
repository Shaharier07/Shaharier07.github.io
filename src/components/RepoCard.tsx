import { repoNotes } from '../data/repositories';
import { useGitHubRepos } from '../hooks/useGitHubRepos';
import { formatDate } from '../utils/formatDate';
import { ExternalLink } from './ExternalLink';

/** One repository, with its language and last update taken from GitHub. */
export function RepoCard({ name }: { name: string }) {
  const repo = useGitHubRepos().repos.find((r) => r.name === name);
  if (!repo) return null;
  return (
    <article className="glass rounded-2xl p-6">
      <h3 className="text-xl font-bold">{repo.name}</h3>
      <p className="mt-2 text-muted">{repoNotes[name]?.about ?? repo.description}</p>
      <dl className="mt-4 flex flex-wrap gap-x-8 gap-y-2">
        <div><dt className="text-sm text-muted">Main language</dt><dd className="font-semibold">{repo.language ?? 'Documents'}</dd></div>
        <div><dt className="text-sm text-muted">Last update</dt><dd className="font-semibold">{formatDate(repo.pushed_at)}</dd></div>
      </dl>
      <p className="mt-5"><ExternalLink href={repo.html_url}>View repository</ExternalLink></p>
    </article>
  );
}
