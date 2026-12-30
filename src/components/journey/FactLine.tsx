import { useState, type CSSProperties } from 'react';
import { Link } from 'react-router';
import { site } from '../../data/site';
import { Flow } from '../Flow';
import { AgentsSymbol, AutomationSymbol, LeadershipSymbol, ProjectsSymbol, YearsSymbol } from './symbols';
import { curves, useSpots } from './wires';

/** Where each fact leads: the section that shows it. In the order of `site.facts`. */
const stations = [
  { to: '/#ai', Symbol: AgentsSymbol },
  { to: '/#experience', Symbol: YearsSymbol },
  { to: '/#projects', Symbol: ProjectsSymbol },
  { to: '/#leadership', Symbol: LeadershipSymbol },
  { to: '/#automation', Symbol: AutomationSymbol },
];

/** The facts as stations on one line of light that runs up into the agent network behind the portrait. On phones the line winds down. */
export function FactLine() {
  const { ref, chart } = useSpots<HTMLDivElement>();
  const [hot, setHot] = useState<number | null>(null);

  const points = chart ? site.facts.map((_, i) => chart.at[i]) : [];
  const segments = curves(points, 26);
  const last = points.at(-1);
  if (chart && last && Math.abs(last.y - points[0].y) < 60) {
    // Beside the portrait the line turns up and ends behind its frame. Below it, the line leaves the screen.
    segments.push(chart.width > 900
      ? `C${last.x + 90} ${last.y + 24} ${chart.width - 70} ${last.y + 26} ${chart.width - 74} ${last.y - 50}V-160`
      : `S${last.x + 90} ${last.y - 20} ${chart.width + 70} ${last.y - 8}`);
  }
  const from = (i: number) => `M${points[i].x} ${points[i].y}${segments.slice(i).join('')}`;

  return (
    <div ref={ref} className="relative">
      {chart && (
        <svg aria-hidden="true" className="appear pointer-events-none absolute inset-0 z-[-1] size-full overflow-visible">
          <Flow d={from(0)} count={7} seconds={18} width={1.75} />
          {hot !== null && <g key={hot} className="fact-way"><Flow d={from(hot)} tone="warm" count={5} seconds={7} width={2} /></g>}
        </svg>
      )}
      <ul className="grid gap-y-5 sm:grid-cols-[repeat(5,auto)]">
        {site.facts.map((fact, i) => {
          // A fact added later leads to "About me" until it gets a station of its own.
          const { to, Symbol } = stations[i] ?? { to: '/#about', Symbol: ProjectsSymbol };
          return (
            <li key={fact} style={{ '--i': i } as CSSProperties} className="max-sm:even:pl-10 sm:pr-4">
              <Link
                to={to}
                onPointerEnter={(e) => e.pointerType === 'mouse' && setHot(i)}
                onPointerLeave={() => setHot(null)}
                onFocus={() => setHot(i)}
                onBlur={() => setHot(null)}
                className="fact flex w-fit items-center gap-x-4 gap-y-2.5 text-lg leading-snug font-semibold font-stretch-semi-expanded sm:flex-col sm:items-start sm:max-xl:text-base"
              >
                <span data-spot={i} className="optic size-13"><Symbol /></span>
                {fact}
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
