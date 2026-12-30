import { Fragment, useState } from 'react';
import { OrbitSystem } from '../components/constellations/OrbitSystem';
import { aboutOf, isTesting, languageOf, toOrbits } from '../components/constellations/orbits';
import { RepoDetail } from '../components/constellations/RepoDetail';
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

/** Lets a long repository name break after an underscore, where a browser would cut it anywhere. */
const Name = ({ children }: { children: string }) => (
  <span>{children.split(/(?<=_)/).map((part, i) => <Fragment key={i}>{i > 0 && <wbr />}{part}</Fragment>)}</span>
);

/** The repositories twice: as a system that turns, and as a complete list of links next to it. Each one lights up in the other. */
export function GitHubPortfolio() {
  const { repos, live, savedAt } = useGitHubRepos();
  const [view, setView] = useState<'testing' | 'all'>('testing');
  const [current, setCurrent] = useState<string | null>(null);
  const [pinned, setPinned] = useState(false);
  const sorted = repos.toSorted((a, b) => rank(a.name) - rank(b.name));
  const shown = view === 'all' ? sorted : sorted.filter(isTesting);
  const languages = [...new Set(repos.map((r) => r.language))].filter((l) => l && !notProgramming.includes(l));
  const open = shown.find((r) => r.name === current);
  const language = open ? languageOf(open) : null;

  const show = (name: string) => {
    if (!pinned) setCurrent(name);
  };
  const choose = (name: string) => {
    const again = pinned && name === current;
    setPinned(!again);
    setCurrent(again ? null : name);
  };

  return (
    <Section id="github" title="GitHub portfolio" lead={<>Public work, from test suites to university projects. <ExternalLink href={site.github}>{`@${site.githubUser}`}</ExternalLink></>}>
      <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-5">
        <Segmented legend="Show" value={view} onChange={setView} options={[{ value: 'testing', label: 'Testing work' }, { value: 'all', label: `All ${repos.length} repositories` }]} />
        <p className="text-muted">Languages used: {languages.join(', ')}</p>
      </div>
      <div className="mt-8 grid gap-x-10 gap-y-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:items-start">
        <div className="min-w-0 lg:sticky lg:top-24">
          <OrbitSystem orbits={toOrbits(shown)} current={open?.name ?? null} language={language} pinned={pinned && !!open} onShow={show} onChoose={choose} />
          <RepoDetail repo={open} mixed={shown.some((r) => !isTesting(r))} />
        </div>
        <ul className="repo-list glass rounded-2xl px-5 sm:px-7">
          {shown.map((r) => (
            <li
              key={r.name}
              data-testing={isTesting(r) || undefined}
              data-on={r === open || undefined}
              data-kin={languageOf(r) === language || undefined}
              onPointerEnter={(e) => e.pointerType === 'mouse' && show(r.name)}
              onFocus={() => show(r.name)}
            >
              <h3 className="min-w-0 text-lg leading-snug wrap-anywhere font-stretch-normal"><ExternalLink href={r.html_url}><Name>{r.name}</Name></ExternalLink></h3>
              <p>{aboutOf(r)}</p>
              <p className="flex flex-wrap gap-x-5 text-[0.9375rem] text-muted"><span>{languageOf(r)}</span><span>{formatDate(r.pushed_at)}</span></p>
            </li>
          ))}
        </ul>
      </div>
      <p className="mt-4 text-[0.9375rem] text-muted" data-testid="github-source">
        {live ? 'Live from GitHub. Dates show the last update.' : `Saved copy from ${formatDate(savedAt)}. Dates show the last update.`}
      </p>
    </Section>
  );
}
