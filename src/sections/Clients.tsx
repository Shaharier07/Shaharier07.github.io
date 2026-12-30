import { ShieldCheck, UsersRound } from 'lucide-react';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { ButtonLink } from '../components/Button';
import { Bridge } from '../components/connect/Bridge';
import { Requirement } from '../components/connect/Requirement';
import { Stage } from '../components/Stage';
import { clientWork as c } from '../data/clients';
import { useCycle } from '../hooks/useCycle';
import { useLive } from '../hooks/useLive';

/** The stops of the bridge, each with its own part of the texts. */
const stages = c.areas.flatMap((area, a) => {
  let next = 0;
  return area.stages.map((s) => ({ name: s.name, area: a, items: area.items.slice(next, (next += s.items)) }));
});
const areas = c.areas.map((area, a) => ({ title: area.title, first: stages.findIndex((s) => s.area === a), stops: stages.flatMap((s, i) => (s.area === a ? [i] : [])) }));

/** Width of each stop on wide screens, in the 1184 px of the page column. */
const widths = [254, 158, 158, 158, 232, 224];
const starts = widths.map((_, i) => widths.slice(0, i).reduce((sum, w) => sum + w, 0));

const ends = { 'Client Expectations': 'type-key-warm', 'Software Quality': 'type-key' } as Record<string, string>;
const headline = c.headline.split(new RegExp(`(${Object.keys(ends).join('|')})`));

const stopOf = (target: EventTarget) => Number((target as Element).closest<HTMLElement>('[data-stop]')?.dataset.stop ?? -1);

export function Clients() {
  const bridge = useLive<HTMLDivElement>('0px 0px -20% 0px');
  // The mouse only looks ahead. A click, a tap or the keyboard decides.
  const [pointed, setPointed] = useState(-1);
  const [step, choose, running] = useCycle(stages.length, bridge.live && pointed < 0, 3400);
  const stage = pointed < 0 ? step : pointed;
  // On narrow screens the way runs down the page: the requirement crosses while the visitor scrolls.
  const [passed, setPassed] = useState(0);
  const list = useRef<HTMLOListElement>(null);
  const shown = !running || bridge.live || pointed >= 0;

  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      const entry = entries.findLast((e) => e.isIntersecting);
      if (!entry) return;
      setPassed(stopOf(entry.target));
      choose(stopOf(entry.target));
    }, { rootMargin: '-46% 0px -52% 0px' });
    // On wide screens these have no box of their own, so nothing happens there.
    list.current!.querySelectorAll('.crossing-stop').forEach((stop) => observer.observe(stop));
    return () => observer.disconnect();
  }, []);

  return (
    <section id="clients" tabIndex={-1} aria-labelledby="clients-title" className="client-band crossing my-10 border-y border-line py-20 md:py-28">
      <div className="shell">
        <Stage>
          <h2 id="clients-title" className="rise text-xl font-bold text-warm sm:text-2xl">{c.title}</h2>
          <p className="rise mt-4 max-w-5xl text-[clamp(2.2rem,1.3rem+3.7vw,4.5rem)] leading-[1.03] font-semibold tracking-tight text-balance font-stretch-semi-expanded" style={{ '--i': 1 } as CSSProperties}>
            {headline.map((part, i) => (ends[part] ? <span key={i} className={ends[part]}>{part}</span> : part))}
          </p>
          <p className="rise mt-6 max-w-[62ch] text-lg text-muted" style={{ '--i': 2 } as CSSProperties}>{c.lead}</p>
        </Stage>

        <div className="crossing-picture">
          <p className="crossing-end crossing-client" data-on={(shown && stage === 0) || undefined}>
            <span><UsersRound size={20} aria-hidden="true" /></span>{c.from}
          </p>
          <Bridge ref={bridge.ref} stops={starts} stage={stage} feedback={c.feedback} />
          <Stage className="crossing-ground">
            <div aria-hidden="true" className="crossing-rail"><div className="crossing-trail" /><div className="crossing-walk"><Requirement stage={passed} /></div></div>
            <ol
              ref={list}
              style={{ '--stops': widths.map((w) => `${w}fr`).join(' ') } as CSSProperties}
              onPointerOver={(e) => e.pointerType === 'mouse' && setPointed(stopOf(e.target))}
              onPointerLeave={() => setPointed(-1)}
              onPointerUp={(e) => e.pointerType !== 'mouse' && stopOf(e.target) >= 0 && choose(stopOf(e.target))}
            >
              {areas.map((area, a) => (
                <li
                  key={area.title} data-stop={area.first} data-lit={(shown && stages[stage].area === a) || undefined}
                  className="crossing-area rise" style={{ '--i': a + 2, '--span': area.stops.length } as CSSProperties}
                >
                  <h3>{area.title}</h3>
                  {area.stops.map((i, n) => (
                    <div
                      key={i} data-stop={i} data-on={(shown && stage === i) || undefined} data-done={(shown && i < stage) || undefined}
                      data-back={i === c.feedback.from ? 'start' : i === c.feedback.to ? 'end' : i > c.feedback.to && i < c.feedback.from ? 'way' : undefined}
                      className="crossing-stop" style={{ '--n': n + 1 } as CSSProperties}
                    >
                      <button type="button" aria-pressed={shown && stage === i} onClick={() => choose(i)} onFocus={() => choose(i)} className="crossing-station">
                        <span aria-hidden="true" className="crossing-bead" />{stages[i].name}
                      </button>
                      <ul>{stages[i].items.map((item) => <li key={item}>{item}</li>)}</ul>
                    </div>
                  ))}
                </li>
              ))}
            </ol>
          </Stage>
          <p className="crossing-end crossing-product" data-on={(shown && stage === stages.length - 1) || undefined}>
            <span><ShieldCheck size={20} aria-hidden="true" /></span>{c.to}
          </p>
        </div>

        <div className="mt-12 flex flex-wrap items-center justify-between gap-x-12 gap-y-6">
          <p className="max-w-[60ch] text-lg font-medium">{c.evidence.text}</p>
          <ButtonLink href={c.evidence.link.href}>{c.evidence.link.label}</ButtonLink>
        </div>
      </div>
    </section>
  );
}
