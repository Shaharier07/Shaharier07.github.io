import type { CSSProperties } from 'react';
import { Flow } from '../Flow';
import { at, bridges, constellations, line, sheets, works, type Sheet, type Work } from './sky';

type Props = { sheet: Sheet; group: number | null; lit: Work[] };

/** The fine net of a printed star chart: circles around the pole, and lines that run towards it. */
function Net({ sheet }: { sheet: Sheet }) {
  const { width, height } = sheets[sheet];
  const [x, y] = [width * 0.62, -height * 0.75];
  const circles = Array.from({ length: 7 }, (_, i) => height * (0.86 + i * 0.16));
  const rays = Array.from({ length: 11 }, (_, i) => (i - 5) * (sheet === 'wide' ? 9 : 5));
  return (
    <g className="sky-net">
      {circles.map((r) => <circle key={r} cx={x} cy={y} r={r.toFixed(1)} />)}
      {rays.map((turn) => <path key={turn} d={`M${x} ${y}v${(height * 2.1).toFixed(1)}`} transform={`rotate(${turn} ${x} ${y})`} />)}
    </g>
  );
}

/** The whole path of one piece of work, drawn from its first skill to its last. */
function Path({ sheet, work }: { sheet: Sheet; work: Work }) {
  const [first, ...rest] = work.path;
  const main = `M${at(sheet, first).join(' ')}${rest.map((to, i) => line(sheet, work.path[i], to)).join('')}`;
  const twins = work.twins.map(([from, to]) => `M${at(sheet, from).join(' ')}${line(sheet, from, to)}`);
  return (
    <g className="tone-warm">
      {[main, ...twins].map((d, i) => (
        <g key={d} style={{ '--i': i } as CSSProperties}>
          <path d={d} pathLength={1} className="sky-path sky-path-glow" />
          <path d={d} pathLength={1} className="sky-path" />
          {i === 0 && <g className="sky-traffic"><Flow d={d} tone="warm" count={1} seconds={9} width={2.4} /></g>}
        </g>
      ))}
    </g>
  );
}

/** The drawn part of the map for one shape of screen. The names are HTML, see SkyMap. */
export function SkyChart({ sheet, group, lit }: Props) {
  const { width, height } = sheets[sheet];
  const links = works.filter((w) => w.groups.length > 1).map((w) => `${w.label} links ${w.groups.map((g) => constellations[g].name).join(', ')}`);
  const label = `Star map of the skills. ${links.join('. ')}.`;
  return (
    <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label={label} className={`sky-chart sky-chart-${sheet}`}>
      <Net sheet={sheet} />
      {constellations.map((c, g) => (
        <g key={c.name} className="sky-lines appear" data-on={group === g || undefined} style={{ '--i': g * 2 } as CSSProperties}>
          {c.lines.map(([a, b]) => <path key={`${a}-${b}`} d={`M${at(sheet, { group: g, star: a }).join(' ')}L${at(sheet, { group: g, star: b }).join(' ')}`} />)}
        </g>
      ))}
      {bridges.map(({ from, to, work }) => (
        <path
          key={`${work}-${from.group}.${from.star}-${to.group}.${to.star}`}
          d={`M${at(sheet, from).join(' ')}${line(sheet, from, to)}`}
          className="sky-bridge"
          data-on={from.group === group || to.group === group || undefined}
        />
      ))}
      {lit.map((w) => <Path key={w.id} sheet={sheet} work={w} />)}
    </svg>
  );
}
