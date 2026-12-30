import { ArrowUpRight } from 'lucide-react';
import type { ReactNode } from 'react';
import type { Project } from '../data/projects';
import { asset } from '../utils/asset';
import { ButtonLink } from './Button';
import { ExternalLink } from './ExternalLink';
import { Caption } from './projects/kit';
import { Marketplace } from './projects/Marketplace';
import { scenes, useStory, type Scene } from './projects/scenes';
import { Stage } from './Stage';
import { StatusTag } from './StatusTag';

/** Where the title, the drawing and the facts stand. On a phone they simply follow each other. */
const grids = {
  wide: { all: '', scene: '', facts: 'md:grid-cols-[1fr_1.5fr_1fr] md:gap-x-10 lg:gap-x-16', actions: 'md:col-span-3' },
  left: { all: 'md:grid-cols-[1.12fr_1fr] md:grid-rows-[auto_1fr] lg:grid-cols-[1.35fr_1fr]', scene: 'md:row-span-2 md:row-start-1', facts: 'md:col-start-2', actions: '' },
  right: { all: 'md:grid-cols-[1fr_1.12fr] md:grid-rows-[auto_1fr] lg:grid-cols-[1fr_1.35fr]', scene: 'md:col-start-2 md:row-span-2 md:row-start-1', facts: 'md:col-start-1', actions: '' },
  /** No drawing: the title on one side, the facts on the other. */
  quiet: { all: 'border-t border-line pt-14 md:grid-cols-2', scene: '', facts: '', actions: '' },
};

/** A link that looks like a button and opens another site. */
export const OutsideButton = ({ href, children }: { href: string; children: ReactNode }) => (
  <ButtonLink href={href} target="_blank" rel="noopener noreferrer">
    {children}<ArrowUpRight size={18} aria-hidden="true" className="-mr-1 shrink-0" /><span className="sr-only">(opens in a new tab)</span>
  </ButtonLink>
);

type Props = { project: Project };

function Entry({ project: p, layout, scope = [], children }: Props & { layout: keyof typeof grids; scope?: string[]; children?: ReactNode }) {
  const grid = grids[layout];
  const big = layout === 'wide';
  return (
    <article className={`grid gap-x-12 gap-y-9 lg:gap-x-20 ${grid.all}`}>
      <Stage className={layout === 'left' || layout === 'right' ? 'md:self-end' : ''}>
        <div className={`rise ${big ? 'max-w-4xl' : ''}`}>
          <StatusTag status={p.status} period={p.period} />
          <h3 className={`mt-3 font-bold ${big ? 'text-[clamp(1.75rem,1.2rem+2.2vw,2.75rem)]' : 'text-[clamp(1.75rem,1.3rem+1.6vw,2.25rem)]'}`}>{p.title}</h3>
          <p className="mt-4 max-w-[62ch] text-lg text-muted">{p.summary}</p>
        </div>
      </Stage>
      {children}
      <div className={`grid content-start gap-y-8 ${grid.facts}`}>
        <dl className="contents">
          <div><dt className="text-sm text-muted">My role</dt><dd className="font-semibold">{p.role}</dd></div>
          <div>
            <dt className="text-sm text-muted">{p.scopeTitle ?? 'Testing scope'}</dt>
            <dd>
              <ul className="mt-1 flex flex-wrap gap-x-5 gap-y-1 font-medium">
                {p.scope.map((s) => <li key={s} className="scope-item" data-lit={scope.includes(s)}>{s}</li>)}
              </ul>
            </dd>
          </div>
          {p.technologies.length > 0 && <div><dt className="text-sm text-muted">Technologies</dt><dd className="font-medium">{p.technologies.join(', ')}</dd></div>}
        </dl>
        <div className={`flex flex-wrap items-center gap-x-7 gap-y-5 ${grid.actions}`}>
          <ButtonLink href={`/projects/${p.slug}`} variant="secondary" aria-label={`Project details: ${p.title}`}>Project details</ButtonLink>
          {p.links.map((r) => (r.button
            ? <OutsideButton key={r.href} href={r.href}>{r.label}</OutsideButton>
            : <ExternalLink key={r.href} href={r.href}>{r.label}</ExternalLink>))}
        </div>
      </div>
    </article>
  );
}

/** An entry whose drawing tells a story in stages. The stage on show also lights its items in the scope. */
function StoryEntry({ project, plan: { Drawing, layout, pace, complete } }: Props & { plan: Scene }) {
  const { stage, scene, scope } = useStory(project, pace);
  return (
    <Entry project={project} layout={layout} scope={scope}>
      <div {...stage} className={`project-scene min-w-0 self-center ${grids[layout].scene}`}><Drawing {...scene} />{!complete && <Caption {...scene} />}</div>
    </Entry>
  );
}

export function ProjectCard({ project }: Props) {
  const { screenshots: [shot], illustration } = project;
  if (shot) return <Entry project={project} layout="wide"><img src={asset(shot.src)} alt={shot.alt} loading="lazy" className="w-full rounded-xl border border-line" /></Entry>;
  if (illustration === 'marketplace') return <Entry project={project} layout="wide"><Marketplace /></Entry>;
  if (illustration) return <StoryEntry project={project} plan={scenes[illustration]} />;
  return <Entry project={project} layout="quiet" />;
}
