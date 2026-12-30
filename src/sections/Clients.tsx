import { ClipboardCheck, Handshake, MessagesSquare, ShieldCheck, SlidersHorizontal, UsersRound } from 'lucide-react';
import { ButtonLink } from '../components/Button';
import { clientWork as c } from '../data/clients';

const icons = { meetings: MessagesSquare, customization: SlidersHorizontal, coordination: Handshake, quality: ClipboardCheck };

// The bridge is drawn for the 1184 px wide page column and scales with it.
const cable = 'M0 24Q592 216 1184 24';
const hangers = [140.5, 441.5, 742.5, 1043.5].map((x) => {
  const t = x / 1184;
  return { x, y: 24 + 384 * t * (1 - t) };
});

const Bridge = () => (
  <svg viewBox="0 0 1184 156" aria-hidden="true" className="bridge block w-full overflow-visible max-lg:hidden">
    <defs>
      <linearGradient id="bridge-cable" x1="0" x2="1184" y1="0" y2="0" gradientUnits="userSpaceOnUse">
        <stop offset="0" stopColor="var(--warm)" />
        <stop offset=".5" stopColor="var(--ink)" />
        <stop offset="1" stopColor="var(--accent)" />
      </linearGradient>
    </defs>
    {hangers.map(({ x, y }) => <path key={x} className="bridge-hanger" d={`M${x} ${y}V156`} />)}
    <path d={cable} fill="none" stroke="url(#bridge-cable)" strokeWidth="2" strokeOpacity=".6" />
    <path d={cable} pathLength={100} className="bridge-pulse" stroke="url(#bridge-cable)" />
    {hangers.map(({ x, y }) => <circle key={x} cx={x} cy={y} r="4" fill="var(--ink)" />)}
  </svg>
);

const pill = 'glass glass-bar inline-flex w-fit items-center gap-3 rounded-full py-2.5 pr-6 pl-3 text-lg font-bold font-stretch-semi-expanded';

export const Clients = () => (
  <section id="clients" tabIndex={-1} aria-labelledby="clients-title" className="client-band my-10 border-y border-line py-20 md:py-28">
    <div className="shell">
      <h2 id="clients-title" className="text-xl font-bold text-warm sm:text-2xl">{c.title}</h2>
      <p className="mt-4 max-w-5xl text-[clamp(2.2rem,1.3rem+3.7vw,4.5rem)] leading-[1.03] font-semibold tracking-tight text-balance font-stretch-semi-expanded">{c.headline}</p>
      <p className="mt-6 max-w-[62ch] text-lg text-muted">{c.lead}</p>

      <div className="bridge-group relative mt-14 lg:mt-16">
        <p className={`${pill} relative z-10 lg:absolute lg:top-0 lg:left-0`}>
          <span className="grid size-9 place-items-center rounded-full bg-warm text-paper"><UsersRound size={19} aria-hidden="true" /></span>{c.from}
        </p>
        <Bridge />
        <ol className="grid gap-x-5 md:grid-cols-2 md:gap-y-5 max-lg:md:mt-6 lg:grid-cols-4">
          {c.areas.map((a) => {
            const Icon = icons[a.icon];
            return (
              <li key={a.title} className="client-area flex flex-col">
                <span aria-hidden="true" className="ml-10 h-6 w-px bg-line md:hidden" />
                <div className="glass client-card flex-1 rounded-3xl p-6">
                  <span className="client-icon mb-6 grid size-14 place-items-center rounded-2xl border border-line">
                    <Icon size={27} strokeWidth={1.5} aria-hidden="true" />
                  </span>
                  <h3 className="text-xl leading-tight font-bold lg:min-h-25">{a.title}</h3>
                  <ul className="mt-5 grid gap-3">
                    {a.items.map((i) => <li key={i} className="border-t border-line pt-3 text-[0.9688rem] leading-snug text-muted">{i}</li>)}
                  </ul>
                </div>
              </li>
            );
          })}
        </ol>
        <span aria-hidden="true" className="ml-10 block h-6 w-px bg-line md:hidden" />
        <p className={`${pill} relative z-10 max-lg:md:mt-6 lg:absolute lg:top-0 lg:right-0`}>
          <span className="grid size-9 place-items-center rounded-full bg-accent text-paper"><ShieldCheck size={19} aria-hidden="true" /></span>{c.to}
        </p>
      </div>

      <div className="mt-12 flex flex-wrap items-center justify-between gap-x-12 gap-y-6">
        <p className="max-w-[60ch] text-lg font-medium">{c.evidence.text}</p>
        <ButtonLink href={c.evidence.link.href}>{c.evidence.link.label}</ButtonLink>
      </div>
    </div>
  </section>
);
