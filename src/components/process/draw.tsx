import type { CSSProperties, ReactNode } from 'react';

/** When a part of a drawing has its turn, in seconds after the drawing starts. The movements are in src/styles/sections/process.css. */
export const at = (seconds: number, more?: Record<string, string | number>) => ({ '--at': `${seconds}s`, ...more }) as CSSProperties;

type Tone = 'cool' | 'warm' | 'pass' | 'fail';

/** A quiet connection, and one light that travels along it once. */
export const Send = ({ d, tone = 'cool', start = 0, seconds = 0.9 }: { d: string; tone?: Tone; start?: number; seconds?: number }) => (
  <g className={`tone-${tone}`} fill="none" stroke="currentColor" strokeLinecap="round">
    <path d={d} className="s-line" strokeWidth="1.6" pathLength={1} style={at(start, { '--for': `${seconds}s` })} />
    <path d={d} className="s-send" strokeWidth="7" pathLength={100} style={at(start, { '--for': `${seconds}s` })} />
  </g>
);

/** A page, a screen or a file. */
export const Sheet = ({ x, y, w, h, className = '' }: { x: number; y: number; w: number; h: number; className?: string }) => (
  <rect x={x} y={y} width={w} height={h} rx="9" className={`d-sheet ${className}`} />
);

/** Lines of writing. */
export const Bar = ({ x, y, w, className = 'd-bar' }: { x: number; y: number; w: number; className?: string }) => (
  <rect x={x} y={y - 3} width={w} height="6" rx="3" className={className} />
);

export const Tick = ({ x, y, r = 9, start = 0 }: { x: number; y: number; r?: number; start?: number }) => (
  <g className="s-pop tone-pass" style={at(start)}>
    <circle cx={x} cy={y} r={r} className="d-disc" />
    <path d={`M${x - r * 0.42} ${y}l${r * 0.3} ${r * 0.34} ${r * 0.56} ${-r * 0.66}`} fill="none" stroke="currentColor" strokeWidth={r * 0.22} strokeLinecap="round" strokeLinejoin="round" />
  </g>
);

/** The words in a drawing. Large enough to stay readable on a phone. */
export const Label = ({ x, y, start, end, children }: { x: number; y: number; start?: number; end?: boolean; children: ReactNode }) => (
  <text x={x} y={y} textAnchor={end ? 'end' : undefined} className={`d-text ${start === undefined ? '' : 's-show'}`} style={start === undefined ? undefined : at(start)}>{children}</text>
);

/** A lit ball, like the .bead of the page. Needs <Lights /> once on the page. */
export const Bead = ({ x, y, r = 7, tone = 'cool', start, halo }: { x: number; y: number; r?: number; tone?: 'cool' | 'warm'; start?: number; halo?: boolean }) => (
  <g className={`tone-${tone} ${start === undefined ? '' : 's-pop'}`} style={start === undefined ? undefined : at(start)}>
    {halo && <circle cx={x} cy={y} r={r * 2.3} className="d-glow" />}
    <circle cx={x} cy={y} r={r} fill={`url(#light-${tone})`} />
  </g>
);

/** The colours of the lit balls, shared by all drawings. */
export const Lights = () => (
  <svg width="0" height="0" aria-hidden="true" className="absolute">
    <defs>
      {(['cool', 'warm'] as const).map((tone) => (
        <radialGradient key={tone} id={`light-${tone}`} cx="0.34" cy="0.28" r="0.8" className={`tone-${tone}`}>
          <stop offset="0" stopColor="#fff" />
          <stop offset="0.4" stopColor="currentColor" />
          <stop offset="1" stopColor="color-mix(in srgb, currentColor 45%, #000)" />
        </radialGradient>
      ))}
    </defs>
  </svg>
);
