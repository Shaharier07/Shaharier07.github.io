import type { CSSProperties } from 'react';
import { about } from '../../data/about';
import { useCycle } from '../../hooks/useCycle';
import { useLive } from '../../hooks/useLive';
import { Flow } from '../Flow';
import { Highlight } from '../Highlight';
import { GoalsSymbol, JourneySymbol, LeadershipSymbol, PhilosophySymbol } from './symbols';
import { useSpots, type Spot } from './wires';

/** In the order of `about.topics`. */
const symbols = [JourneySymbol, LeadershipSymbol, PhilosophySymbol, GoalsSymbol];

/**
 * An optical bench: the kinds of testing are light that a lens gathers in one point, with the tools in orbit around it.
 * The chosen topic decides what that point sends out, or combines. On phones its words light up in its text instead.
 */
export function QualityLens() {
  const { ref: stage, live } = useLive<HTMLDivElement>();
  const { ref, chart } = useSpots<HTMLDivElement>();
  const [topic, choose] = useCycle(about.topics.length, live, 5200);
  const at = chart?.at;

  const { lens, core } = at ?? {};
  // The light bends in the middle of the lens and meets in the core.
  const rays = at ? about.craft.map((_, i) => {
    const from = at[`craft-${i}`];
    return `M${from.x + from.w / 2 + 10} ${from.y}H${lens!.x}L${core!.x} ${core!.y}`;
  }) : [];
  const fan = at ? about.topics[topic].words.map((_, i) => {
    const to = at[`word-${topic}-${i}`];
    const [start, end] = [`${core!.x} ${core!.y}`, `${to.x} ${to.y}`];
    return { d: about.topics[topic].combined ? `M${end}L${start}` : `M${start}L${end}`, shown: to.w > 0 };
  }).filter((ray) => ray.shown) : [];
  /** From a topic up to the core, under the lens. */
  const call = (i: number) => {
    const from = at![`topic-${i}`];
    const rail = at!['topic-0'].y - 14;
    const under = lens!.y + lens!.h / 2;
    return `M${from.x} ${from.y}V${rail}C${from.x} ${under} ${core!.x} ${rail + 10} ${core!.x} ${under - 20}V${core!.y}`;
  };
  /** A point in the lens, in percent of its width and height. */
  const glass = (x: number, y: number) => `${lens!.x + (x / 100 - 0.5) * lens!.w} ${lens!.y + (y / 100 - 0.5) * lens!.h}`;
  /** The light between a point and the ends of its rays. */
  const cone = (ends: (Spot | undefined)[]) => ends[0] && ends[1] ? `M${core!.x} ${core!.y}L${ends[0].x} ${ends[0].y}V${ends[1].y}Z` : '';

  return (
    <div ref={stage} className="-mx-5 overflow-x-clip px-5">
      <div ref={ref} className="relative mt-20">
        {at && lens && core && (
          <svg aria-hidden="true" className="appear pointer-events-none absolute inset-0 size-full overflow-visible">
            <defs>
              <linearGradient id="lens-in"><stop stopColor="var(--comet-cool)" stopOpacity="0.02" /><stop offset="1" stopColor="var(--comet-cool)" stopOpacity="0.34" /></linearGradient>
              <linearGradient id="lens-body"><stop stopColor="#fff" stopOpacity="0.3" /><stop offset="0.3" stopColor="var(--comet-cool)" stopOpacity="0.1" /><stop offset="0.68" stopColor="var(--comet-cool)" stopOpacity="0.05" /><stop offset="1" stopColor="var(--comet-warm)" stopOpacity="0.42" /></linearGradient>
              <linearGradient id="lens-rim" x2="0" y2="1"><stop stopColor="var(--comet-core)" /><stop offset="0.2" stopColor="var(--comet-cool)" /><stop offset="0.42" stopColor="#b7a6f7" /><stop offset="0.62" stopColor="var(--comet-warm)" /><stop offset="0.8" stopColor="#7fd3cb" /><stop offset="1" stopColor="var(--comet-core)" /></linearGradient>
              <linearGradient id="lens-shine" x2="0" y2="1"><stop stopColor="#fff" stopOpacity="0" /><stop offset="0.4" stopColor="#fff" stopOpacity="0.7" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></linearGradient>
              <linearGradient id="lens-out"><stop stopColor="var(--comet-warm)" stopOpacity="0.3" /><stop offset="1" stopColor="var(--comet-warm)" stopOpacity="0" /></linearGradient>
            </defs>
            <path d={cone([{ ...at['craft-0'], x: lens.x }, { ...at[`craft-${about.craft.length - 1}`], x: lens.x }])} fill="url(#lens-in)" />
            {/* A new key starts all lights together: they meet in the core, and what it sends out leaves at that moment. */}
            <g key={topic}>
              {rays.map((d) => <Flow key={d} d={d} count={1} seconds={4.4} width={1.25} />)}
              <g className="bench-out">
                {fan.length > 0 && <path d={cone([at[`word-${topic}-0`], at[`word-${topic}-${fan.length - 1}`]])} fill="url(#lens-out)" />}
                {fan.map(({ d }) => <Flow key={d} d={d} tone="warm" count={1} seconds={4.4} width={1.5} />)}
                <Flow d={call(topic)} tone="warm" count={1} seconds={4.4} width={1.5} />
              </g>
            </g>
            <path d={`M${glass(50, 0)}C${glass(116, 30)} ${glass(116, 70)} ${glass(50, 100)}C${glass(-16, 70)} ${glass(-16, 30)} ${glass(50, 0)}Z`} fill="url(#lens-body)" stroke="url(#lens-rim)" strokeWidth={1.5} />
            <path d={`M${glass(38, 13)}C${glass(7, 36)} ${glass(7, 62)} ${glass(34, 84)}`} fill="none" stroke="url(#lens-shine)" strokeWidth={2.5} strokeLinecap="round" />
          </svg>
        )}

        <div
          role="img"
          aria-label={`${about.craft.length} kinds of testing pass through one lens, ${about.lens}, and meet in one point, with ${about.tools.join(', ')} around it`}
          className="bench relative grid"
        >
          <ul className="flex flex-col justify-between py-[4%] text-[0.8125rem] font-semibold sm:text-base">
            {about.craft.map((name, i) => <li key={name} data-spot={`craft-${i}`} style={{ '--i': i } as CSSProperties} className="rise w-fit whitespace-nowrap">{name}</li>)}
          </ul>
          <div data-spot="lens" className="bench-lens">
            <p className="bench-caption">{about.lens}</p>
          </div>
          <div className="bench-focus relative grid place-items-center">
            <div className="bench-orbit" />
            <div data-spot="core" className="optic bench-core">
              {symbols.map((Symbol, i) => <span key={i} data-on={i === topic} className="bench-symbol"><Symbol /></span>)}
            </div>
            <ul className="bench-tools">
              {about.tools.map((name, i) => <li key={name} style={{ '--i': i } as CSSProperties}><span style={{ '--i': i } as CSSProperties} className="float block">{name}</span></li>)}
            </ul>
          </div>
          <div className="hidden md:grid">
            {about.topics.map(({ title, words }, t) => (
              <ul key={title} data-on={t === topic} className="bench-words flex flex-col justify-center gap-[7%]">
                {words.map((word, i) => (
                  <li key={word} style={{ '--i': i } as CSSProperties} className="flex items-center gap-4 text-lg leading-tight font-semibold font-stretch-semi-expanded lg:text-xl">
                    <span data-spot={`word-${t}-${i}`} className="bead bead-warm size-2.5 shrink-0" />
                    <span className="first-letter:uppercase">{word}</span>
                  </li>
                ))}
              </ul>
            ))}
          </div>
        </div>

        <div className="relative mt-14 grid gap-x-10 gap-y-9 md:grid-cols-2 lg:grid-cols-4">
          {about.topics.map((t, i) => (
            <div key={t.title} onClick={() => choose(i)} data-on={i === topic} className="topic relative cursor-pointer pl-9 lg:pt-7 lg:pl-0">
              <span aria-hidden="true" data-spot={`topic-${i}`} className="topic-bead bead absolute top-4 left-0 size-3.5 lg:top-0" />
              <h3 className="text-xl font-bold font-stretch-semi-expanded lg:max-xl:text-lg">
                <button type="button" aria-pressed={i === topic} className="min-h-11 text-left hover:text-warm">{t.title}</button>
              </h3>
              <p className="text-pretty text-muted"><Highlight text={t.text} words={i === topic ? t.words : []} className="text-warm" /></p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
