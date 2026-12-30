import { ArrowLeft } from 'lucide-react';
import { Link, useParams } from 'react-router';
import { ButtonLink } from '../components/Button';
import { CheckList } from '../components/CheckList';
import { ExternalLink } from '../components/ExternalLink';
import { Illustration } from '../components/illustrations';
import { Placeholder } from '../components/Placeholder';
import { Scene } from '../components/Scene';
import { StatusTag } from '../components/StatusTag';
import { projects } from '../data/projects';
import { asset } from '../utils/asset';
import { NotFoundPage } from './NotFoundPage';

export function ProjectPage() {
  const { slug } = useParams();
  const index = projects.findIndex((p) => p.slug === slug);
  if (index < 0) return <NotFoundPage />;
  const p = projects[index];
  const next = projects[(index + 1) % projects.length];

  return (
    <article>
      <header className="border-b border-line">
        <div className="shell pt-8 pb-14 md:pb-20">
          <Link to="/#projects" className="inline-flex min-h-11 items-center gap-2 font-semibold hover:text-accent"><ArrowLeft size={18} aria-hidden="true" />All projects</Link>
          <div className="mt-8"><StatusTag status={p.status} period={p.period} /></div>
          <h1 className="mt-3 max-w-4xl text-[clamp(2rem,1.3rem+3vw,3.4rem)] font-bold tracking-tight">{p.title}</h1>
          <p className="mt-5 max-w-[65ch] text-lg text-muted">{p.summary}</p>
        </div>
      </header>
      <div className="shell grid gap-14 py-16 md:py-24 lg:grid-cols-[1.3fr_1fr] lg:gap-20">
        <div className="grid content-start gap-12">
          <section aria-labelledby="scope"><h2 id="scope" className="mb-5 text-2xl font-bold">{p.scopeTitle ?? 'Testing scope'}</h2><CheckList items={p.scope} columns /></section>
          {p.details.map((d) => (
            <section key={d.title}>
              <h2 className="mb-4 text-2xl font-bold">{d.title}</h2>
              {d.text && <p className="max-w-[65ch] text-muted">{d.text}</p>}
              {d.items && <ul className="grid max-w-[65ch] list-disc gap-2 pl-5 text-muted marker:text-accent">{d.items.map((i) => <li key={i}>{i}</li>)}</ul>}
            </section>
          ))}
        </div>
        <aside aria-label="Project facts" className="grid content-start gap-8">
          <dl className="grid gap-5">
            <div><dt className="text-muted">My role</dt><dd className="text-lg font-bold">{p.role}</dd></div>
            {p.technologies.length > 0 && <div><dt className="text-muted">Technologies</dt><dd className="text-lg font-bold">{p.technologies.join(', ')}</dd></div>}
            {p.links.length > 0 && <div><dt className="text-muted">Links</dt><dd className="mt-1 grid justify-items-start gap-2">{p.links.map((r) => <ExternalLink key={r.href} href={r.href}>{r.label}</ExternalLink>)}</dd></div>}
          </dl>
          {p.illustration && <div className="glass rounded-2xl p-6"><Illustration kind={p.illustration} /></div>}
          {!p.illustration && p.scene && <div className="glass overflow-hidden rounded-2xl"><Scene kind={p.scene} /></div>}
          {p.screenshots.length ? p.screenshots.map((s) => <img key={s.src} src={asset(s.src)} alt={s.alt} loading="lazy" className="w-full rounded-md border border-line" />) : <p><Placeholder>Add project screenshots</Placeholder></p>}
        </aside>
      </div>
      <nav aria-label="More projects" className="border-t border-line">
        <div className="shell flex flex-wrap items-center justify-between gap-5 py-10">
          <p className="text-lg"><span className="text-muted">Next project: </span><Link to={`/projects/${next.slug}`} className="font-bold hover:text-accent">{next.title}</Link></p>
          <ButtonLink href="/#contact">Contact Me</ButtonLink>
        </div>
      </nav>
    </article>
  );
}
