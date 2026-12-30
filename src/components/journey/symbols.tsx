import type { CSSProperties, SVGProps } from 'react';

/** Line drawings that sit in a glass lens. The moving parts carry the class of their movement, see journey.css. */
const Drawing = ({ children, ...rest }: SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="symbol" {...rest}>{children}</svg>
);
const around = (count: number, r: number, turn = 0) =>
  Array.from({ length: count }, (_, i) => {
    const angle = ((i / count) * 360 + turn) * (Math.PI / 180);
    return [16 + Math.cos(angle) * r, 16 + Math.sin(angle) * r].map((n) => Number(n.toFixed(2)));
  });

/** A coordinator with its agents around it. */
export const AgentsSymbol = () => (
  <Drawing>
    <g className="sym-turn">
      {around(6, 11.5).map(([x, y]) => <path key={`${x} ${y}`} d={`M16 16 ${x} ${y}`} strokeWidth={0.9} opacity={0.55} />)}
      {around(6, 11.5).map(([x, y]) => <circle key={`${x} ${y}`} cx={x} cy={y} r={2} fill="currentColor" stroke="none" />)}
    </g>
    <circle cx={16} cy={16} r={4.2} className="sym-warm" fill="currentColor" stroke="none" />
  </Drawing>
);

/** Four rings, as in a tree: one for every year. */
export const YearsSymbol = () => (
  <Drawing>
    {[3.2, 6.8, 10.4, 14].map((r, i) => (
      <circle key={r} cx={16} cy={16} r={r} pathLength={1} className={`sym-ring ${i === 3 ? 'sym-warm' : ''}`} style={{ '--i': i } as CSSProperties} transform={`rotate(${i * 70 - 90} 16 16)`} strokeDasharray="0.84 1" />
    ))}
  </Drawing>
);

/** Finished layers of work, one on the other. */
export const ProjectsSymbol = () => (
  <Drawing>
    {[23, 17.5, 12].map((y, i) => (
      <path key={y} d={`M16 ${y - 7.5} 28.5 ${y} 16 ${y + 7.5} 3.5 ${y}Z`} className={`sym-layer ${i === 2 ? 'sym-warm' : ''}`} style={{ '--i': i } as CSSProperties} fill="var(--glass-body)" />
    ))}
  </Drawing>
);

/** One in front, and the team behind. */
export const LeadershipSymbol = () => (
  <Drawing>
    <path d="M16 9.5 6 23M16 9.5 16 23M16 9.5 26 23" strokeWidth={1.1} pathLength={1} className="sym-lines" />
    {[6, 16, 26].map((x, i) => <circle key={x} cx={x} cy={24.5} r={2.7} fill="var(--glass-body)" className="sym-follow" style={{ '--i': i } as CSSProperties} />)}
    <circle cx={16} cy={7.5} r={4.2} className="sym-warm" fill="currentColor" stroke="none" />
  </Drawing>
);

/** A run that starts itself again. */
export const AutomationSymbol = () => (
  <Drawing>
    <g className="sym-turn">
      <path d="M27.5 13.2A12 12 0 0 0 6 9.4M4.5 18.8A12 12 0 0 0 26 22.6" />
      <path d="M6.2 4.2 5.8 9.6 11.2 10M25.8 27.8 26.2 22.4 20.8 22" />
    </g>
    <path d="M13.2 11.5v9l7.3-4.5Z" className="sym-warm" fill="currentColor" stroke="none" />
  </Drawing>
);

/** Steps that lead upwards. */
export const JourneySymbol = () => (
  <Drawing>
    <path d="M3 27C9 27 7 20 13 20S17 13 22 13 24.5 8 26 6.5" pathLength={1} className="sym-lines" />
    {[[3, 27], [13, 20], [22, 13]].map(([x, y]) => <circle key={x} cx={x} cy={y} r={2} fill="currentColor" stroke="none" />)}
    <circle cx={26.5} cy={6} r={3.6} className="sym-warm" fill="currentColor" stroke="none" />
  </Drawing>
);

/** One light, seen as four qualities. */
export const PhilosophySymbol = () => (
  <Drawing>
    {[0, 90, 180, 270].map((turn, i) => (
      <path key={turn} d="M16 14.5C11.5 11 11.5 6 16 2.5 20.5 6 20.5 11 16 14.5Z" transform={`rotate(${turn} 16 16)`} className={i === 0 ? 'sym-warm' : ''} />
    ))}
    <circle cx={16} cy={16} r={1.6} fill="currentColor" stroke="none" />
  </Drawing>
);

/** Four strengths that meet in one point. */
export const GoalsSymbol = () => (
  <Drawing>
    {[45, 135, 225, 315].map((turn) => <path key={turn} d="M16 1.5V8.5M13 6 16 9 19 6" transform={`rotate(${turn} 16 16)`} />)}
    <circle cx={16} cy={16} r={3.8} className="sym-warm" fill="currentColor" stroke="none" />
  </Drawing>
);
