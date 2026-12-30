import type { CSSProperties } from 'react';
import type { Job } from '../../data/experience';

const turn = (i: number) => ({ '--i': i }) as CSSProperties;

/** A web panel: a frame with a bar on top, a menu and some rows. */
const Panel = ({ x, y, w = 58, h = 44, i = 0 }: { x: number; y: number; w?: number; h?: number; i?: number }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect width={w} height={h} rx={5} className="sketch-body" />
    <path d={`M0 10H${w}`} strokeOpacity={0.5} />
    <circle cx={6} cy={5} r={1.2} fill="currentColor" stroke="none" />
    <path d={`M14 10V${h}`} strokeOpacity={0.3} />
    {[0, 1, 2].map((row) => <path key={row} d={`M20 ${18 + row * 9}h${w - 30 - (row % 2) * 8}`} strokeOpacity={0.7} />)}
    <rect width={w} height={h} rx={5} className="sketch-lit" style={turn(i)} />
  </g>
);
const Phone = ({ x, y, i = 0 }: { x: number; y: number; i?: number }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect width={24} height={44} rx={5} className="sketch-body" />
    <path d="M9 4.5h6" strokeOpacity={0.7} />
    {[13, 21, 29].map((row, r) => <path key={row} d={`M6 ${row}h${12 - r * 2}`} strokeOpacity={0.7} />)}
    <rect width={24} height={44} rx={5} className="sketch-lit" style={turn(i)} />
  </g>
);
const Person = ({ x, y, warm = false }: { x: number; y: number; warm?: boolean }) => (
  <g transform={`translate(${x} ${y})`} className={warm ? 'sym-warm' : ''}>
    <circle r={5} className="sketch-body" />
    <path d="M-9 17c0-6 4-9 9-9s9 3 9 9" className="sketch-body" />
  </g>
);

const sketches = {
  /** One product: its admin panel, and then its app. */
  first: (
    <>
      <path d="M72 44h26" className="sketch-link" pathLength={1} style={turn(1)} />
      <Panel x={8} y={20} w={64} h={48} />
      <Phone x={98} y={22} i={2} />
    </>
  ),
  /** Bigger products: an admin panel, a store panel and the apps, tested together. */
  panels: (
    <>
      <path d="M36 46C36 66 52 70 63 70M104 46C104 66 98 70 87 70" className="sketch-link" pathLength={1} style={turn(1)} />
      <Panel x={6} y={4} />
      <Panel x={76} y={4} i={1} />
      <Phone x={63} y={42} i={2} />
    </>
  ),
  /** What the client asks for becomes the missing piece of the product. */
  custom: (
    <>
      <path d="M8 16a6 6 0 0 1 6-6h34a6 6 0 0 1 6 6v18a6 6 0 0 1-6 6H26l-9 9v-9h-3a6 6 0 0 1-6-6Z" className="sketch-body" />
      <path d="M18 21h26M18 29h16" strokeOpacity={0.7} />
      <path d="M54 26C70 26 72 24 84 24" className="sketch-link" pathLength={1} />
      <rect x={82} y={12} width={52} height={66} rx={6} className="sketch-body" />
      <path d="M82 23h52" strokeOpacity={0.5} />
      <rect x={88} y={29} width={18} height={18} rx={3} strokeOpacity={0.6} />
      <rect x={88} y={53} width={18} height={18} rx={3} strokeOpacity={0.6} />
      <rect x={110} y={53} width={18} height={18} rx={3} strokeOpacity={0.6} />
      <rect x={110} y={29} width={18} height={18} rx={3} strokeDasharray="3 3" strokeOpacity={0.6} />
      <rect x={110} y={29} width={18} height={18} rx={3} className="sym-warm sketch-piece" />
    </>
  ),
  /** One person who plans and guides, and the team. */
  lead: (
    <>
      {[20, 53, 87, 120].map((x, i) => <path key={x} d={`M70 32C70 44 ${x} 38 ${x} 54`} className="sketch-link" pathLength={1} style={turn(i)} />)}
      <Person x={70} y={10} warm />
      {[20, 53, 87, 120].map((x) => <Person key={x} x={x} y={62} />)}
    </>
  ),
};

/** A small drawing of what a job was about. It plays while its job is chosen. */
export const RoleSketch = ({ name }: { name: NonNullable<Job['sketch']> }) => (
  <svg viewBox="7 0 134 88" fill="none" stroke="currentColor" strokeWidth={1.4} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="sketch">{sketches[name]}</svg>
);
