import { useState, type CSSProperties, type ReactNode } from 'react';
import { agentCount, aiPrinciples } from '../../data/ai';
import { useCycle } from '../../hooks/useCycle';
import { useLive } from '../../hooks/useLive';
import { at, Bar, Bead, Send, Sheet, Tick } from './draw';

const round = (value: number) => Math.round(value * 10) / 10;

/** Three pieces of proof arrive. Each closes a third of the seal, and only then does the verdict appear. */
const Seal = () => (
  <>
    {[34, 100, 166].map((y, i) => (
      <g key={y}>
        <Send d={`M88 ${y}C150 ${y} 150 100 ${i === 1 ? 206 : 218} ${i === 1 ? 100 : 100 + (i - 1) * 30}`} start={0.3 + i * 0.75} />
        <g className="s-rise" style={at(0.1 + i * 0.75)}>
          <Sheet x={28} y={y - 23} w={60} h={46} />
          {i === 0 && <path d="M36 48l13-16 11 11 7-6 13 12" className="d-line tone-cool" />}
          {i === 1 && <><Bar x={38} y={90} w={34} /><Bar x={38} y={101} w={26} /><Bar x={38} y={112} w={38} /></>}
          {i === 2 && [156, 176].map((row) => <g key={row}><circle cx="42" cy={row} r="4" className="d-ring tone-cool" /><Bar x={53} y={row} w={25} /></g>)}
        </g>
      </g>
    ))}
    <circle cx="264" cy="100" r="58" className="d-dashed" />
    <circle cx="264" cy="100" r="44" className="s-pop d-glow tone-pass" style={at(2.95)} />
    {[0, 1, 2].map((i) => (
      <circle key={i} cx="264" cy="100" r="58" pathLength={3} transform={`rotate(${150 + i * 120} 264 100)`} strokeDasharray="0.97 2.03" className="s-arc d-strong tone-pass" style={at(1.05 + i * 0.75)} />
    ))}
    <path d="M242 102l15 15 30-33" pathLength={1} className="s-draw d-strong tone-pass" style={at(2.95)} />
  </>
);

/** The coordinator and the whole team around it. The places are worked out once. */
const team = Array.from({ length: agentCount - 1 }, (_, i) => {
  const inner = i < 11;
  const turn = inner ? (i + 0.5) / 11 : (i - 11) / (agentCount - 12);
  return { x: round(180 + Math.cos(turn * 2 * Math.PI) * (inner ? 82 : 146)), y: round(100 + Math.sin(turn * 2 * Math.PI) * (inner ? 47 : 84)) };
});
const needed = [9, 13, 18];

const Choice = () => (
  <>
    {team.map((p, i) => !needed.includes(i) && <circle key={i} cx={p.x} cy={p.y} r={i < 11 ? 4.5 : 5.5} className="d-idle" />)}
    {needed.map((n, i) => (
      <g key={n}>
        <Send d={`M180 100L${team[n].x} ${team[n].y}`} tone="warm" start={1 + i * 0.35} seconds={0.7} />
        <Bead x={team[n].x} y={team[n].y} r={8} tone="warm" start={1.6 + i * 0.35} halo />
      </g>
    ))}
    <circle cx="180" cy="100" r="30" className="d-glow tone-cool" />
    <circle cx="180" cy="100" r="17" className="d-orb" />
    <circle cx="180" cy="100" r="17" pathLength={1} className="s-draw d-strong tone-cool" style={at(0.2)} />
  </>
);

const layer = (y: number) => `M30 ${y}l56-19 56 19-56 19z`;

/** Runs pile up in the memory. The next one gets two things from it: an old issue to test again, and a duplicate to leave out. */
const Memory = () => (
  <>
    {[152, 128, 104, 80].map((y, i) => <path key={y} d={layer(y)} className={`s-drop d-layer ${i === 3 ? 'tone-warm' : 'tone-cool'}`} style={at(0.15 + i * 0.4)} />)}
    <Send d="M146 104C186 104 178 74 222 74" tone="warm" start={2} />
    <Send d="M146 128C186 128 186 122 222 122" start={2.4} />
    <g className="s-rise" style={at(1.7)}>
      <Sheet x={222} y={34} w={106} h={136} />
      <Bar x={238} y={51} w={44} />
      <Bead x={245} y={78} tone="warm" /><Bar x={261} y={78} w={30} />
      <Bead x={245} y={122} /><Bar x={261} y={122} w={44} />
    </g>
    <Tick x={308} y={78} r={10} start={3} />
    <g className="s-show" style={at(3.2)}>
      <circle cx="245" cy="148" r="6" className="d-dashed" /><path d="M261 148h44" className="d-dashed" />
      <path d="M236 148h76" pathLength={1} className="s-draw d-line tone-fail" style={at(3.6)} />
    </g>
  </>
);

const drawings: (() => ReactNode)[] = [Seal, Choice, Memory];

/** The three rules of the agent team, each as a small drawing that plays once when it has its turn. */
export function Principles() {
  const { ref, live } = useLive<HTMLUListElement>();
  const [now, choose] = useCycle(drawings.length, live, 5600);
  const [replays, setReplays] = useState(0);
  return (
    <ul ref={ref} data-stage="" className="my-16 grid gap-x-10 gap-y-12 md:my-20 md:grid-cols-3">
      {aiPrinciples.map((p, i) => {
        const Drawing = drawings[i];
        return (
          <li key={p.name} data-now={now === i} className="principle rise" style={{ '--i': i } as CSSProperties}>
            <button
              type="button"
              aria-label={`Play the drawing: ${p.name}`}
              onClick={() => { choose(i); setReplays(replays + 1); }}
              className="principle-stage block w-full rounded-3xl"
            >
              <svg key={now === i ? replays : 'rest'} viewBox="0 0 360 200" aria-hidden="true" className="flow-scene block w-full" data-rest={now !== i || undefined}><Drawing /></svg>
            </button>
            <h3 className="mt-5 text-xl font-bold text-balance">{p.name}</h3>
            <p className="mt-1.5 text-muted">{p.text}</p>
          </li>
        );
      })}
    </ul>
  );
}
