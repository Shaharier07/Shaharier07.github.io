import { ArrowUp, ArrowUpRight, Mail } from 'lucide-react';
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { Link } from 'react-router';
import { footer, type FooterLink } from '../data/footer';
import { site } from '../data/site';
import { useLive } from '../hooks/useLive';
import { GitHubIcon, LinkedInIcon } from './icons';

/** Few and slow: place from the left and from below in %, size in px, seconds for one way up. */
const sparks = [
  [4, 22, 3, 19], [70, 34, 3, 23], [16, 10, 2, 26], [84, 12, 2, 21], [38, 16, 3, 28], [94, 46, 3, 24], [58, 9, 2, 22],
  [76, 62, 2, 30], [27, 48, 2, 25], [64, 52, 3, 27], [47, 66, 2, 29], [9, 58, 2, 31], [89, 72, 2, 26], [33, 30, 2, 24],
];

/** An icon in a small glass disc. Under the mouse it flies off to the upper right and an arrow takes its place. */
const Chip = ({ children }: { children: ReactNode }) => (
  <span aria-hidden="true" className="footer-chip">{children}<ArrowUpRight /></span>
);

function NavLink({ label, href, icon }: FooterLink) {
  const text = <span className="footer-word">{label}</span>;
  if (!icon) return <Link to={href} className="footer-link">{text}</Link>;
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className="footer-link footer-social">
      {text}
      <Chip>{icon === 'github' ? <GitHubIcon /> : <LinkedInIcon />}</Chip>
      <span className="sr-only">(opens in a new tab)</span>
    </a>
  );
}

function BackToTop() {
  // Each press starts the arrow again, also on touch screens, where nothing hovers.
  const [runs, setRuns] = useState(0);
  const go = () => {
    setRuns((n) => n + 1);
    window.scrollTo({ top: 0 });
    // The keyboard goes on from the top as well.
    document.getElementById('main')?.focus({ preventScroll: true });
  };
  return (
    <button type="button" onClick={go} aria-label="Back to top" className="footer-top">
      <span className="max-sm:hidden">Back to top</span>
      <span key={runs} aria-hidden="true" data-run={runs > 0 || undefined} className="footer-top-disc"><ArrowUp /><ArrowUp /></span>
    </button>
  );
}

export function Footer() {
  const { ref } = useLive<HTMLElement>();
  const year = useRef<HTMLSpanElement>(null);
  // The page may have been built last year.
  useEffect(() => {
    year.current!.textContent = String(new Date().getFullYear());
  }, []);

  return (
    <footer ref={ref} data-stage="" className="footer-light footer-end">
      <div aria-hidden="true">
        {sparks.map(([x, y, size, seconds], i) => (
          <span key={i} className="footer-spark" style={{ left: `${x}%`, bottom: `${y}%`, '--size': `${size}px`, '--seconds': `${seconds}s`, '--part': -((i * 0.37) % 1).toFixed(2) } as CSSProperties} />
        ))}
      </div>
      <div aria-hidden="true" className="footer-line"><div className="shell"><div className="relative"><span className="footer-rest" /></div></div></div>

      <div className="shell">
        <div className="footer-grid">
          <div className="rise @container min-w-0">
            {/* As large as fits on one line. */}
            <p className="type-gradient w-fit text-[clamp(1.25rem,8.5cqi,2.25rem)] leading-tight font-bold tracking-tight whitespace-nowrap font-stretch-semi-expanded">{site.name}</p>
            <p className="mt-2 text-lg leading-snug font-semibold">{footer.title}</p>
            <ul className="footer-specialties">
              {footer.specialties.map((name, i) => <li key={name}><span className={i % 2 ? 'type-key-warm' : 'type-key'}>{name}</span></li>)}
            </ul>
            <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2">
              <a href={`mailto:${site.email}`} className="footer-link footer-mail"><Chip><Mail /></Chip><span className="footer-word">{site.email}</span></a>
              {site.openToOpportunities && <p className="flex min-h-9 items-center gap-3 font-semibold text-pass"><span aria-hidden="true" className="grid w-8 place-items-center"><span className="footer-open" /></span>Open to opportunities</p>}
            </div>
          </div>
          <nav aria-label="Footer" className="contents">
            {footer.groups.map(({ name, links }, i) => (
              <div key={name} className="footer-group rise" style={{ '--i': i + 1 } as CSSProperties}>
                <h2 id={`footer-${name.toLowerCase()}`}>{name}</h2>
                <ul aria-labelledby={`footer-${name.toLowerCase()}`}>
                  {links.map((link) => <li key={link.label}><NavLink {...link} /></li>)}
                </ul>
              </div>
            ))}
          </nav>
        </div>
        <div className="footer-base">
          <p className="min-w-0 text-[0.9375rem] text-muted">
            © <span ref={year} suppressHydrationWarning>{new Date().getFullYear()}</span> {site.name}. <span className="whitespace-nowrap">All rights reserved.</span>
          </p>
          <BackToTop />
        </div>
      </div>
    </footer>
  );
}
