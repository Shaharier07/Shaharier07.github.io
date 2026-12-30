import { useId, type Ref } from 'react';
import { Flow } from '../Flow';
import { Requirement } from './Requirement';

/** The bridge is drawn for the 1184 px wide page column. Its deck runs on to both edges of the screen. */
const width = 1184;
const deck = 264;
const tower = { left: 236, right: 948, top: 22 };
const reach = 306;
const middle = (tower.left + tower.right) / 2;

const cableAt = (x: number) => {
  const outside = Math.max(tower.left - x, x - tower.right);
  if (outside > 0) return tower.top + (outside / reach) * (deck - tower.top);
  return 152 - (152 - tower.top) * ((x - middle) / (middle - tower.left)) ** 2;
};
const cable = `M${tower.left - reach} ${deck}L${tower.left} ${tower.top}Q${middle} ${2 * 152 - tower.top} ${tower.right} ${tower.top}L${tower.right + reach} ${deck}`;
const hangers = Array.from({ length: 35 }, (_, i) => tower.left + 35.6 * (i - 8)).filter((x) => Math.abs(x - tower.left) > 1 && Math.abs(x - tower.right) > 1);

const Towers = () => [tower.left, tower.right].map((x) => <path key={x} d={`M${x - 3} ${tower.top - 6}h6l3 ${deck - tower.top + 40}h-12Z`} />);

type Props = { ref: Ref<HTMLDivElement>; /** Left edge of each stop. */ stops: number[]; stage: number; feedback: { from: number; to: number } };

/** The picture for wide screens: one stop of the crossing after another, seen from the side. */
export function Bridge({ ref, stops, stage, feedback }: Props) {
  const id = useId();
  const at = stops.map((x) => x + 10);
  const [from, to] = [at[feedback.from], at[feedback.to]];
  const last = stage === stops.length - 1;
  /** The stop whose part of the bridge a hanger holds. */
  const nearest = (x: number) => at.reduce((best, stop, i) => (Math.abs(stop - x) < Math.abs(at[best] - x) ? i : best), 0);
  return (
    <div ref={ref} data-stage="" aria-hidden="true" className="crossing-bridge">
      <svg viewBox={`0 0 ${width} ${deck}`}>
        <defs>
          <linearGradient id={`${id}line`} x1="-60" x2={width + 60} y1="0" y2="0" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="var(--comet-warm)" /><stop offset=".5" stopColor="var(--type-mid)" /><stop offset="1" stopColor="var(--comet-cool)" />
          </linearGradient>
          <linearGradient id={`${id}tower`} x1="0" x2="0" y1={tower.top} y2={deck + 34} gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="var(--ink)" stopOpacity=".9" /><stop offset=".84" stopColor="var(--ink)" stopOpacity=".34" /><stop offset="1" stopColor="var(--ink)" stopOpacity="0" />
          </linearGradient>
        </defs>
        {/* The far side of the bridge */}
        <g transform="translate(15 -10)" opacity=".3">
          <path d={cable} pathLength={1} className="draw" fill="none" stroke="var(--ink)" strokeWidth="1.5" />
          <g fill={`url(#${id}tower)`} className="appear"><Towers /></g>
        </g>
        <path d={`M-900 ${deck - 11}H2084V${deck}H-900Z`} fill={`url(#${id}line)`} opacity=".13" />
        <path d={`M-900 ${deck - 11}H2084`} stroke="var(--ink)" strokeOpacity=".2" />
        {hangers.map((x, i) => (
          <path key={i} d={`M${x.toFixed(1)} ${cableAt(x).toFixed(1)}V${deck}`} className="crossing-hanger appear" data-on={nearest(x) === stage || undefined} style={{ '--i': 4 + i * 0.25 } as React.CSSProperties} />
        ))}
        <g fill={`url(#${id}tower)`} className="appear"><Towers /></g>
        <path d={cable} pathLength={1} className="draw" fill="none" stroke={`url(#${id}line)`} strokeWidth="2.5" />
        <path d={`M-900 ${deck}H2084`} stroke="var(--ink)" strokeOpacity=".3" strokeWidth="2" />
        <path
          d={`M-900 ${deck}H2084`} className="crossing-done" data-first={stage === 0 || undefined} stroke={`url(#${id}line)`}
          strokeDasharray={2984} strokeDashoffset={last ? 0 : 2084 - at[stage]}
        />
        {/* Feedback goes back until it is resolved */}
        <Flow d={`M${from - 5} ${deck + 12}C${from - 60} ${deck + 58} ${to + 66} ${deck + 58} ${to + 13} ${deck + 15}`} tone="warm" count={3} seconds={2.6} active={stage === feedback.from} />
        <path d={`M${to + 22} ${deck + 13}l-10 1 3 10`} className="crossing-back" data-on={stage === feedback.from || undefined} />
      </svg>
      <div className="crossing-way" data-first={stage === 0 || undefined} style={{ transform: `translateX(${(at[stage] / width) * 100}%)` }}>
        <Requirement stage={stage} />
      </div>
    </div>
  );
}
