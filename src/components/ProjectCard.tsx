import type { Project } from '../data/projects';
import { asset } from '../utils/asset';
import { ButtonLink } from './Button';
import { ExternalLink } from './ExternalLink';
import { Illustration } from './illustrations';
import { Scene } from './Scene';
import { StatusTag } from './StatusTag';

export function ProjectCard({ project: p }: { project: Project }) {
  const [shot] = p.screenshots;
  const compact = !shot && !p.illustration;
  return (
    <article className={`glass grid overflow-hidden rounded-3xl ${compact ? 'grid-rows-[auto_1fr]' : 'lg:col-span-3 lg:grid-cols-[1.15fr_1fr]'}`}>
      {compact && p.scene && <div className="border-b border-line bg-well"><Scene kind={p.scene} /></div>}
      <div className={`flex flex-col p-6 ${compact ? 'sm:p-7' : 'sm:p-9'}`}>
        <div><StatusTag status={p.status} period={p.period} /></div>
        <h3 className={`mt-3 text-2xl font-bold ${compact ? '' : 'sm:text-[1.875rem]'}`}>{p.title}</h3>
        <p className="mt-3 text-muted">{p.summary}</p>
        <dl className="mt-6 grid gap-5">
          <div><dt className="text-sm text-muted">My role</dt><dd className="font-semibold">{p.role}</dd></div>
          <div>
            <dt className="text-sm text-muted">{p.scopeTitle ?? 'Testing scope'}</dt>
            <dd><ul className="mt-1 flex flex-wrap gap-x-5 gap-y-1 font-medium">{p.scope.map((s) => <li key={s}>{s}</li>)}</ul></dd>
          </div>
          {p.technologies.length > 0 && <div><dt className="text-sm text-muted">Technologies</dt><dd className="font-medium">{p.technologies.join(', ')}</dd></div>}
        </dl>
        <div className="mt-auto flex flex-wrap items-center gap-x-7 gap-y-4 pt-8">
          <ButtonLink href={`/projects/${p.slug}`} variant="secondary" aria-label={`Project details: ${p.title}`}>Project details</ButtonLink>
          {p.links.map((r) => <ExternalLink key={r.href} href={r.href}>{r.label}</ExternalLink>)}
        </div>
      </div>
      {!compact && (
        <div className={`border-t border-line bg-well p-6 sm:p-9 lg:grid lg:border-t-0 lg:border-l ${!shot && p.illustration === 'requests' ? 'max-md:hidden' : ''}`}>
          {shot ? <img src={asset(shot.src)} alt={shot.alt} loading="lazy" className="w-full self-center rounded-md" /> : <Illustration kind={p.illustration} />}
        </div>
      )}
    </article>
  );
}
