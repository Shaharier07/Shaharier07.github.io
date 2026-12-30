import type { LucideIcon } from 'lucide-react';
import type { CSSProperties, ReactNode } from 'react';
import type { ProjectStage } from '../../data/projects';

/** The shared parts of the project scenes: glass blocks, devices, moving orders, and the buttons that choose a stage. */

export type SceneProps = {
  stages: ProjectStage[];
  step: number;
  choose: (step: number) => void;
  /** On the project page: bigger, with the text of every stage. */
  large?: boolean;
};

export type Point = readonly [number, number];

/** Places a point of a ground plan in the drawing, seen from above at an angle. x runs to the lower right, y to the lower left, z up. */
export const iso = (x: number, y: number, z = 0): Point => [Math.round((x - y) * 8.66) / 10, Math.round((x + y) * 5 - z * 10) / 10];
export const path = (...points: Point[]) => points.map((p, i) => `${i ? 'L' : 'M'}${p.join(' ')}`).join('');

/** The colours every scene fills its shapes with. Once per page is enough. */
export const GlassDefs = () => (
  <svg width="0" height="0" aria-hidden="true" className="absolute">
    <linearGradient id="project-fill" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stopColor="var(--ink)" stopOpacity=".24" />
      <stop offset="1" stopColor="var(--ink)" stopOpacity=".04" />
    </linearGradient>
    <linearGradient id="project-edge" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stopColor="var(--ink)" stopOpacity=".85" />
      <stop offset=".45" stopColor="var(--ink)" stopOpacity=".18" />
      <stop offset="1" stopColor="var(--accent)" stopOpacity=".65" />
    </linearGradient>
    <linearGradient id="project-warm" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stopColor="#ffd9ba" />
      <stop offset="1" stopColor="#d9783a" />
    </linearGradient>
    <radialGradient id="project-bead" cx=".35" cy=".3">
      <stop offset="0" stopColor="#fff" />
      <stop offset=".5" stopColor="#ffbd8a" />
      <stop offset="1" stopColor="#a5521d" />
    </radialGradient>
  </svg>
);

type Tone = 'warm' | 'cool';

/** A solid block on the ground plan. */
export function Box({ at: [x, y, z = 0], size: [w, d, h], tone }: { at: readonly number[]; size: readonly [number, number, number]; tone?: Tone }) {
  const p = (a: number, b: number, c: number) => iso(x + a * w, y + b * d, z + c * h);
  const faces = (
    <>
      <path className="project-face-left" d={`${path(p(0, 1, 1), p(1, 1, 1), p(1, 1, 0), p(0, 1, 0))}Z`} />
      <path className="project-face-right" d={`${path(p(1, 0, 1), p(1, 1, 1), p(1, 1, 0), p(1, 0, 0))}Z`} />
      <path className="project-face-top" d={`${path(p(0, 0, 1), p(1, 0, 1), p(1, 1, 1), p(0, 1, 1))}Z`} />
    </>
  );
  return tone ? <g className="project-block" data-tone={tone}>{faces}</g> : faces;
}

/** A part of a drawing that lights up while its stage is on. */
export const Part = ({ on, children }: { on: boolean; children: ReactNode }) => <g className="project-part" data-on={on}>{children}</g>;

/** A screen that floats over the scene. `lines` are short strokes that stand for its content. */
export const Screen = ({ x, y, w, h, r = 9, lines, children }: { x: number; y: number; w: number; h: number; r?: number; lines?: string; children?: ReactNode }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect width={w} height={h} rx={r} className="project-screen" />
    {lines && <path d={lines} className="project-screen-lines" />}
    {children}
  </g>
);

/** Puts a flat drawing upright on the ground plan. It faces the lower left, or with `turned` the lower right. */
export const Wall = ({ at: [x, y, z = 0], h, turned, children }: { at: readonly number[]; h: number; turned?: boolean; children: ReactNode }) => (
  <g transform={`matrix(.866 ${turned ? -0.5 : 0.5} 0 1 ${iso(x, y, z + h).join(' ')})`}>{children}</g>
);

/** The thing that travels: an order, a sale or a request. It goes from the first point to the last one, over one more at most, and stays there. */
export function Token({ points, seconds = 2, Icon }: { points: Point[]; seconds?: number; Icon?: LucideIcon }) {
  const stops = points.length > 2 ? points : [points[0], points.at(-1)!, points.at(-1)!];
  const at = Object.fromEntries(stops.flatMap(([x, y], i) => [[`--x${i}`, `${x}px`], [`--y${i}`, `${y}px`]]));
  return (
    <g key={points.join()} className="project-token" data-bends={points.length > 2} style={{ ...at, '--seconds': `${seconds}s` } as CSSProperties}>
      <circle r={Icon ? 27 : 13} className="project-token-glow" />
      <circle r={Icon ? 16 : 6} fill="url(#project-bead)" />
      {Icon && <Icon x={-9} y={-9} size={18} strokeWidth={2.2} color="#2a1003" />}
    </g>
  );
}

/** Where a label stands in a drawing, in parts of its width and height. */
export type Place = readonly [number, number];

/**
 * The buttons that choose a stage. On a wide drawing each one stands at its part, on a narrow one they are a list under it.
 * On the project page the list with the texts does the choosing, and these are plain labels.
 */
export const Labels = ({ stages, step, choose, large, places }: SceneProps & { places: Place[] }) => (
  <ol className={`project-labels ${large ? 'project-labels-plain' : ''}`} aria-hidden={large}>
    {stages.map((s, i) => (
      <li key={s.name} style={{ '--x': `${places[i][0] * 100}%`, '--y': `${places[i][1] * 100}%` } as CSSProperties}>
        {large
          ? <span className="project-label" data-on={i === step}>{s.name}</span>
          : <button type="button" className="project-label" data-on={i === step} aria-pressed={i === step} onClick={() => choose(i)}>{s.name}</button>}
      </li>
    ))}
  </ol>
);

/** The text of the chosen stage. All texts share one place, so nothing below jumps. */
export const Caption = ({ stages, step }: Pick<SceneProps, 'stages' | 'step'>) => (
  <div className="project-caption">
    {stages.map((s, i) => <p key={s.name} data-on={i === step}><strong>{s.name}.</strong> {s.text}</p>)}
  </div>
);

/** Every stage with its text, for the project page. */
export const StageList = ({ stages, step, choose, across }: SceneProps & { across?: boolean }) => (
  <ol className={`grid gap-2 ${across ? 'sm:max-lg:grid-cols-2 lg:auto-cols-fr lg:grid-flow-col' : 'md:max-lg:grid-cols-2'}`}>
    {stages.map((s, i) => (
      <li key={s.name}>
        <button type="button" className="project-entry" data-on={i === step} aria-pressed={i === step} onClick={() => choose(i)}>
          <span className="block font-bold">{s.name}</span>
          <span className="mt-1 block text-[0.9375rem] leading-snug text-pretty text-muted">{s.text}</span>
        </button>
      </li>
    ))}
  </ol>
);
