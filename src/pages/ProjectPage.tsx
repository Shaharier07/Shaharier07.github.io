import { ArrowLeft } from 'lucide-react';
import { Link, useParams } from 'react-router';
import { ButtonLink } from '../components/Button';
import { CheckList } from '../components/CheckList';
import { ExternalLink } from '../components/ExternalLink';
import { Placeholder } from '../components/Placeholder';
import { OutsideButton } from '../components/ProjectCard';
import { Conditions } from '../components/projects/Conditions';
import { GlassDefs, StageList } from '../components/projects/kit';
import { Marketplace, TestingAreas } from '../components/projects/Marketplace';
import { scenes, useStory, type Scene } from '../components/projects/scenes';
import { StatusTag } from '../components/StatusTag';
import { projects, type Project } from '../data/projects';
import { asset } from '../utils/asset';
import { NotFoundPage } from './NotFoundPage';

/** Keeps words like Multi-Vendor on one line. */
const unbroken = (title: string) =>
  title.split(/(\S+-\S+)/).map((part, i) => (i % 2 ? <span key={i} className="whitespace-nowrap">{part}</span> : part));

/** The drawing of the project at full size, with the text of every stage beside or under it. */
function Story({ project, plan: { Drawing, layout, pace, complete } }: { project: Project; plan: Scene }) {
  const { stage, scene } = useStory(project, pace);
  const wide = layout === 'wide';
  return (
    <div {...stage} className={complete ? '' : `grid items-center gap-10 ${wide ? '' : 'lg:grid-cols-[1.9fr_1fr] lg:gap-16'}`}>
      <div className="project-scene min-w-0"><Drawing {...scene} large /></div>
      {!complete && <StageList {...scene} across={wide} />}
    </div>
  );
}

export function ProjectPage() {
  const { slug } = useParams();
  const index = projects.findIndex((p) => p.slug === slug);
  if (index < 0) return <NotFoundPage />;
  const p = projects[index];
  const next = projects[(index + 1) % projects.length];
  const buttons = p.links.filter((r) => r.button);
  const links = p.links.filter((r) => !r.button);
  const market = p.illustration === 'marketplace';
  const scope = (
    <section aria-labelledby="scope">
      <h2 id="scope" className={`text-2xl font-bold ${market ? 'mb-9' : 'mb-5'}`}>{p.scopeTitle ?? 'Testing scope'}</h2>
      {market ? <TestingAreas /> : <CheckList items={p.scope} columns />}
    </section>
  );

  return (
    <article key={p.slug}>
      <GlassDefs />
      <header className="border-b border-line">
        <div className="shell pt-8 pb-14 md:pb-16">
          <Link to="/#projects" className="inline-flex min-h-11 items-center gap-2 font-semibold hover:text-accent active:text-accent"><ArrowLeft size={18} aria-hidden="true" />All projects</Link>
          <div className="mt-8"><StatusTag status={p.status} period={p.period} /></div>
          <h1 className="mt-3 max-w-4xl text-[clamp(2rem,1.3rem+3vw,3.4rem)] font-bold tracking-tight">{unbroken(p.title)}</h1>
          <p className="mt-5 max-w-[65ch] text-lg text-muted">{p.summary}</p>
          {buttons.length > 0 && <p className="mt-7 flex flex-wrap gap-4">{buttons.map((r) => <OutsideButton key={r.href} href={r.href}>{r.label}</OutsideButton>)}</p>}
        </div>
      </header>
      {p.illustration && (
        <div className="border-b border-line">
          <div className="shell py-12 md:py-20">{p.illustration === 'marketplace' ? <Marketplace /> : <Story project={p} plan={scenes[p.illustration]} />}</div>
        </div>
      )}
      {market && <div className="border-b border-line"><div className="shell py-16 md:py-24">{scope}</div></div>}
      <div className="shell grid gap-14 py-16 md:py-24 lg:grid-cols-[1.9fr_1fr] lg:gap-20">
        <div className="grid min-w-0 content-start gap-12">
          {!market && scope}
          {p.details.map((d) => (
            <section key={d.title}>
              <h2 className="mb-4 text-2xl font-bold">{d.title}</h2>
              {d.text && <p className="max-w-[65ch] text-muted">{d.text}</p>}
              {d.items && <ul className="grid max-w-[65ch] list-disc gap-2 pl-5 text-pretty text-muted marker:text-accent">{d.items.map((i) => <li key={i}>{i}</li>)}</ul>}
              {d.drawing === 'conditions' && <div className="mt-8"><Conditions /></div>}
            </section>
          ))}
        </div>
        <aside aria-label="Project facts" className="grid content-start gap-8 md:max-lg:row-start-1">
          <dl className="grid content-start gap-5 md:max-lg:grid-cols-3 md:max-lg:gap-10">
            <div><dt className="text-muted">My role</dt><dd className="text-lg font-bold">{p.role}</dd></div>
            {p.technologies.length > 0 && <div><dt className="text-muted">Technologies</dt><dd className="text-lg font-bold">{p.technologies.join(', ')}</dd></div>}
            {links.length > 0 && <div><dt className="text-muted">Links</dt><dd className="mt-1 grid justify-items-start gap-2 pointer-coarse:gap-4">{links.map((r) => <ExternalLink key={r.href} href={r.href}>{r.label}</ExternalLink>)}</dd></div>}
          </dl>
          {p.screenshots.length ? p.screenshots.map((s) => <img key={s.src} src={asset(s.src)} alt={s.alt} loading="lazy" className="w-full rounded-md border border-line" />) : <p className="empty:hidden"><Placeholder>Add project screenshots</Placeholder></p>}
        </aside>
      </div>
      <nav aria-label="More projects" className="border-t border-line">
        <div className="shell flex flex-wrap items-center justify-between gap-5 py-10 sm:flex-nowrap">
          <Link to={`/projects/${next.slug}`} className="py-2 text-lg text-balance hover:text-accent active:text-accent"><span className="text-muted">Next project: </span><span className="font-bold">{unbroken(next.title)}</span></Link>
          <ButtonLink href="/#contact" className="shrink-0">Contact Me</ButtonLink>
        </div>
      </nav>
    </article>
  );
}
