import { useId, type CSSProperties } from 'react';
import { Flow } from '../Flow';

const width = 1184;
/** Where the last year stands. The text column of the publication starts there. */
export const paperAt = 553;
const base = 300;
const rise = 22;

type Props = {
  /** First year, last year of the studies, year of the paper. */
  years: { from: number; to: number; paper: number };
  /** Narrow screens show the drawing in two parts, each with its own text. */
  part?: 'study' | 'paper';
  className?: string;
};

/**
 * One line tells the whole journey: a step for every year of the studies, then the paper, where the line rises into the smart stick
 * that notices the next step ahead. Text stays in HTML so that it keeps its size.
 */
export function StudyPath({ years, part, className = '' }: Props) {
  const id = useId();
  const x = (year: number) => ((year - years.from) / (years.paper - years.from)) * paperAt;
  const steps = years.to - years.from;
  const top = base - steps * rise;
  const climb = `M0 ${base}${Array.from({ length: steps }, (_, i) => `H${x(years.from + i + 1).toFixed(1)}V${base - (i + 1) * rise}`).join('')}`;
  const tip = 826;
  const grip = { x: tip - 100, y: top - 178 };
  const sensor = { x: tip - 36, y: top - 64 };
  const next = 1022;
  const end = part === 'paper' ? top + 66 : base + 46;
  const box = part === 'study' ? [-28, top - 50, 560, end - top + 50] : part === 'paper' ? [paperAt - 28, 0, 560, end] : [0, 0, width, end];
  const [left, up, w, h] = box;
  const labels = [
    { year: years.from, y: base, show: part !== 'paper' },
    { year: years.to, y: top, show: part !== 'paper' },
    { year: years.paper, y: top, show: part !== 'study' },
  ];
  return (
    <div aria-hidden="true" className={`study-path ${className}`} data-part={part}>
      <svg viewBox={box.join(' ')}>
        <defs>
          <linearGradient id={`${id}ground`} x1="0" x2="0" y1={top - 60} y2={end} gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="var(--comet-cool)" stopOpacity=".2" /><stop offset="1" stopColor="var(--comet-cool)" stopOpacity="0" />
          </linearGradient>
          <linearGradient id={`${id}fade`} x1="0" x2={width} y1="0" y2="0" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#000" /><stop offset=".12" stopColor="#fff" /><stop offset=".84" stopColor="#fff" /><stop offset="1" stopColor="#000" />
          </linearGradient>
          <mask id={`${id}mask`} maskUnits="userSpaceOnUse" x="0" y="0" width={width} height={end}><path d={`M0 0H${width}V${end}H0Z`} fill={`url(#${id}fade)`} /></mask>
          <linearGradient id={`${id}line`} x1="0" x2={width} y1="0" y2="0" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="var(--type-cool)" stopOpacity=".35" /><stop offset=".36" stopColor="var(--type-cool)" />
            <stop offset=".62" stopColor="var(--type-warm)" /><stop offset=".86" stopColor="var(--type-warm)" /><stop offset="1" stopColor="var(--type-warm)" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d={`${climb}H${next}V${top - 52}H${width}V${end}H0Z`} fill={`url(#${id}ground)`} mask={`url(#${id}mask)`} className="appear" />
        <g fill="none" strokeLinejoin="round" strokeLinecap="round" stroke={`url(#${id}line)`} strokeWidth="2.5">
          <path d={`${climb}H${paperAt}`} pathLength={1} className="draw study-years" />
          <path d={`M${paperAt} ${top}H${next}V${top - 52}H${width}`} pathLength={1} className="draw study-ground" style={{ '--i': 6 } as CSSProperties} />
        </g>
        {/* The stick: a white shaft with a coloured end, as such sticks have, and one point that senses what is ahead. */}
        <g fill="none" strokeLinecap="round" className="study-stick">
          <path d={`M${tip} ${top - 3}L${grip.x} ${grip.y}q-9 -16 -24 -10t-10 24`} pathLength={1} className="draw" stroke="var(--ink)" strokeWidth="6" style={{ '--i': 9 } as CSSProperties} />
          <path d={`M${tip} ${top - 3}l-18 -32`} className="appear" stroke="var(--type-warm)" strokeWidth="6" style={{ '--i': 14 } as CSSProperties} />
        </g>
        {[0, 1, 2, 3].map((i) => {
          const r = 44 + i * 40;
          const [dx, dy] = [r * Math.cos(0.36), r * Math.sin(0.36)].map((v) => +v.toFixed(1));
          return <path key={i} d={`M${sensor.x + dx} ${sensor.y - dy}A${r} ${r} 0 0 1 ${sensor.x + dx} ${sensor.y + dy}`} className="study-wave" style={{ '--i': i } as CSSProperties} />;
        })}
        <path d={`M${next} ${top}V${top - 52}h34`} className="study-found" />
        <circle cx={sensor.x} cy={sensor.y} r="8" className="study-sensor" />
        {/* The connected device */}
        <path d={`M${grip.x + 6} ${grip.y - 4}C${grip.x + 54} ${grip.y - 30} ${grip.x + 108} ${grip.y - 24} ${grip.x + 148} ${grip.y + 12}`} className="study-link" />
        <g className="study-device">
          <rect x={grip.x + 156} y={grip.y - 14} width="38" height="66" rx="8" />
          <path d={`M${grip.x + 170} ${grip.y + 43}h10M${grip.x + 166} ${grip.y + 20}l6 -9 6 14 6 -8`} />
        </g>
        {/* One light goes the whole way, up the stick and on to the device. */}
        <Flow d={`${climb}H${tip}L${grip.x} ${grip.y}C${grip.x + 54} ${grip.y - 30} ${grip.x + 108} ${grip.y - 24} ${grip.x + 148} ${grip.y + 12}`} count={1} seconds={12} tone="warm" width={2.4} />
        {labels.map((l) => l.show && <circle key={l.year} cx={x(l.year)} cy={l.y} r="7" className="study-year" />)}
      </svg>
      {labels.map((l) => l.show && (
        <span key={l.year} data-last={l.year === years.to || undefined} style={{ left: `${((x(l.year) - left) / w) * 100}%`, top: `${((l.y - up) / h) * 100}%` }}>{l.year}</span>
      ))}
    </div>
  );
}
