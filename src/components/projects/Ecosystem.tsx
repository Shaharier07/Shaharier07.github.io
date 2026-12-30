import type { CSSProperties, ReactNode } from 'react';
import { agentPhases } from '../../data/ai';
import { skillCount } from '../../data/projects';
import { Caption, type SceneProps } from './kit';

/** One glass layer of the tower. Only its front stays visible under the layer above, so everything on it stands there. */
const Layer = ({ children, small }: { children?: ReactNode; small?: boolean }) => (
  <svg viewBox="0 0 400 152" aria-hidden="true" className="eco-layer">
    <g transform={small ? 'translate(90 33) scale(.55)' : undefined}>
      <path d="M10 72 200 140 390 72V80L200 148 10 80Z" className="eco-side" />
      <path d="M200 4 390 72 200 140 10 72Z" className="eco-face" />
    </g>
    {children}
  </svg>
);

/** Rows of dots on the front of a layer. The first row is the one nearest to the viewer. */
const dots = (rows: number[], step: number, y: number, r: number) =>
  rows.flatMap((count, row) => Array.from({ length: count }, (_, i) => <circle key={`${row}-${i}`} cx={200 + (i - (count - 1) / 2) * step} cy={y - row * step * 0.62} r={r} />));
const beads = (count: number) => dots(count > 5 ? [5, count - 5] : [count], 28, 112, 7);
const skillDots = dots([6, 9, skillCount - 15], 18, 117, 4.2);

/**
 * The system as a tower of glass: the coordinator on top, one layer per phase with a bead for each agent, and the skills
 * and tools they all stand on. A request falls through the layers in the order the phases work.
 */
export function Ecosystem({ stages, step, choose }: SceneProps) {
  const rows = stages.length + 3;
  return (
    <>
      <div className="eco" style={{ '--at': step + 1, '--rows': rows } as CSSProperties}>
        <span className="eco-beam" aria-hidden="true"><i /></span>
        <ol aria-label="Layers of the system">
          <li style={{ zIndex: rows }}>
            <Layer small><path d="M200 22 232 60 200 98 168 60Z" className="eco-gem" /><path d="M200 22V98M168 60 200 70 232 60" className="eco-gem-edge" /></Layer>
            <span className="eco-name">Coordinator</span>
            <p>Picks the agents a request needs</p>
          </li>
          {stages.map((s, i) => (
            <li key={s.name} data-on={i === step} data-past={i < step} style={{ zIndex: rows - 1 - i }}>
              <Layer><g className="eco-beads">{beads(agentPhases[i].agents.length)}</g></Layer>
              <button type="button" className="eco-name" aria-pressed={i === step} onClick={() => choose(i)}>{s.name}</button>
              <p><span className="eco-agents">{s.text}</span><span className="eco-count"><span className="sr-only">Agents: </span>{agentPhases[i].agents.length}</span></p>
            </li>
          ))}
          <li className="eco-base" style={{ zIndex: 1 }}>
            <Layer><g className="eco-dots">{skillDots}</g></Layer>
            <span className="eco-name">{skillCount} reusable skills</span>
            <p>Many shared between agents</p>
          </li>
          <li className="eco-base" style={{ zIndex: 0 }}>
            <Layer><path d="M134 96 162 86 190 96 162 106ZM210 96 238 86 266 96 238 106ZM172 114 200 104 228 114 200 124Z" className="eco-socket" /></Layer>
            <span className="eco-name">MCP tools</span>
            <p>Connected to the session, such as a browser</p>
          </li>
        </ol>
      </div>
      <div className="eco-caption"><Caption stages={stages} step={step} /></div>
    </>
  );
}
