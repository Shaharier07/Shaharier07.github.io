import type { Repo } from '../../hooks/useGitHubRepos';
import { formatDate } from '../../utils/formatDate';
import { ExternalLink } from '../ExternalLink';
import { aboutOf, languageOf } from './orbits';

/** What the chosen body is. Before a choice it explains the drawing. */
export const RepoDetail = ({ repo, mixed }: { repo?: Repo; mixed: boolean }) => (
  <div className="repo-detail" data-testid="repo-detail">
    {repo ? (
      <div key={repo.name} className="repo-detail-body">
        <p className="text-lg leading-snug font-bold wrap-anywhere font-stretch-semi-expanded">{repo.name}</p>
        <p className="mt-1">{aboutOf(repo)}</p>
        <p className="mt-1 flex flex-wrap items-baseline gap-x-5 text-muted">
          <span>{languageOf(repo)}</span>
          <span>Last update {formatDate(repo.pushed_at)}</span>
          <ExternalLink href={repo.html_url}>Open on GitHub</ExternalLink>
        </p>
      </div>
    ) : (
      <div className="text-muted">
        <p>Each orbit is a language. Choose a body to see its repository.</p>
        <p className="mt-2 flex flex-wrap gap-x-6 gap-y-1">
          <span className="repo-key" data-testing="">Testing work</span>
          {mixed && <span className="repo-key">Other projects</span>}
        </p>
      </div>
    )}
  </div>
);
