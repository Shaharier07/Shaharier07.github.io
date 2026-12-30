import type { CSSProperties } from 'react';

type Props = {
  /** The path, as in <path d>. The lights run from its start to its end. */
  d: string;
  tone?: 'cool' | 'warm' | 'pass' | 'fail';
  /** How many lights are on the way at once. */
  count?: number;
  /** Seconds from start to end. */
  seconds?: number;
  /** Off: only the quiet line is left. */
  active?: boolean;
  width?: number;
};

/** A connection in an SVG drawing: a quiet line with lights that run along it. One path each, so even many are cheap. */
export const Flow = ({ d, tone = 'cool', count = 2, seconds = 4, active = true, width = 1.5 }: Props) => (
  <g className={`flow flow-${tone}`} data-active={active} style={{ '--count': count, '--seconds': `${seconds}s` } as CSSProperties}>
    <path d={d} className="flow-line" strokeWidth={width} />
    <path d={d} className="flow-glow" strokeWidth={width * 6} pathLength={100} />
    <path d={d} className="flow-light" strokeWidth={width * 2.6} pathLength={100} />
  </g>
);
