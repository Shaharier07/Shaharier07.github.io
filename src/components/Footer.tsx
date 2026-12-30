import { Link } from 'react-router';
import { sections } from '../data/navigation';
import { site } from '../data/site';
import { ExternalLink } from './ExternalLink';

export const Footer = () => (
  <footer className="border-t border-line py-14">
    <div className="shell grid gap-10 md:grid-cols-[1.2fr_2fr_auto]">
      <div>
        <p className="text-lg font-bold font-stretch-semi-expanded">{site.name}</p>
        <p className="text-muted">{site.role}, {site.location}</p>
      </div>
      <nav aria-label="Footer">
        <ul className="grid grid-cols-2 gap-x-6 sm:grid-cols-3">
          {sections.map((s) => (
            <li key={s.id}>
              <Link to={`/#${s.id}`} className="inline-flex min-h-9 items-center text-muted hover:text-ink">{s.label}</Link>
            </li>
          ))}
        </ul>
      </nav>
      <ul className="grid content-start gap-3">
        <li><ExternalLink href={site.github}>GitHub</ExternalLink></li>
        <li><ExternalLink href={site.linkedin}>LinkedIn</ExternalLink></li>
      </ul>
    </div>
  </footer>
);
