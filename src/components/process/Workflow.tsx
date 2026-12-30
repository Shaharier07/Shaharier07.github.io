import { Bug, Camera, Compass, FileSearch, FileText, GitBranch, History, type LucideIcon } from 'lucide-react';
import { useRef, useState, type CSSProperties, type KeyboardEvent } from 'react';
import { aiWorkflow } from '../../data/ai';
import { useCycle } from '../../hooks/useCycle';
import { useLive } from '../../hooks/useLive';
import { Flow } from '../Flow';
import { stageScenes } from './stageScenes';

const icons: LucideIcon[] = [FileSearch, GitBranch, Compass, Bug, Camera, History, FileText];

/** Heights in the list of agents and skills, in px. They are fixed, so that the lines meet the names without measuring. */
const [HEAD, ROW, GAP] = [30, 44, 12];

function Team({ agents, skills }: { agents: string[]; skills: string[] }) {
  const groups = [
    { name: 'Agents on it', items: agents, tone: 'warm' as const, top: 0 },
    { name: 'Skills they use', items: skills, tone: 'cool' as const, top: HEAD + agents.length * ROW + GAP },
  ];
  const height = groups[1].top + HEAD + skills.length * ROW;
  const ends = groups.flatMap((g) => g.items.map((_, i) => ({ tone: g.tone, y: g.top + HEAD + (i + 0.5) * ROW })));
  return (
    <div className="chamber-team">
      <svg aria-hidden="true" width="64" height={height} className="max-md:hidden">
        {ends.map(({ tone, y }) => <Flow key={y} d={`M0 ${height / 2}C34 ${height / 2} 24 ${y} 64 ${y}`} tone={tone} count={1} seconds={4.5} />)}
      </svg>
      <svg aria-hidden="true" width="40" height={height} className="md:hidden">
        {ends.map(({ tone, y }) => <Flow key={y} d={`M${tone === 'warm' ? 8 : 16} 0V${y - 14}q0 14 14 14H40`} tone={tone} count={1} seconds={4.5} />)}
      </svg>
      <dl className="min-w-0 flex-1">
        {groups.map((g, i) => (
          <div key={g.name} style={{ marginTop: i * GAP }}>
            <dt style={{ height: HEAD }} className="pl-3 text-sm leading-[30px] text-muted">{g.name}</dt>
            {g.items.map((name) => (
              <dd key={name} style={{ height: ROW }} className="flex items-center gap-3 leading-tight font-medium">
                <span aria-hidden="true" className={`size-3 shrink-0 bead ${g.tone === 'warm' ? 'bead-warm' : ''}`} />{name}
              </dd>
            ))}
          </div>
        ))}
      </dl>
    </div>
  );
}

/** The seven stages as one pipe. The task runs through it, and the stage it is in opens up below. */
export function Workflow() {
  const { ref, live } = useLive<HTMLDivElement>();
  const [held, setHeld] = useState(false);
  const [step, choose] = useCycle(aiWorkflow.length, live && !held, 7500);
  const nodes = useRef<(HTMLButtonElement | null)[]>([]);

  const onKeyDown = (e: KeyboardEvent) => {
    const now = nodes.current.indexOf(e.target as HTMLButtonElement);
    const last = aiWorkflow.length - 1;
    const next = { ArrowRight: now + 1, ArrowDown: now + 1, ArrowLeft: now - 1, ArrowUp: now - 1, Home: 0, End: last }[e.key];
    if (now < 0 || next === undefined) return;
    e.preventDefault();
    const to = next > last ? 0 : next < 0 ? last : next;
    choose(to);
    nodes.current[to]!.focus();
  };

  return (
    <div ref={ref} data-stage="" onPointerEnter={(e) => setHeld(e.pointerType === 'mouse')} onPointerLeave={() => setHeld(false)}>
      <h3 className="text-2xl font-bold md:text-3xl">AI testing workflow</h3>
      <ol onKeyDown={onKeyDown} className="pipe glass mt-6 rounded-3xl">
        {aiWorkflow.map((stage, i) => {
          const Icon = icons[i];
          const Scene = stageScenes[i];
          const open = step === i;
          return (
            <li key={stage.name} data-state={open ? 'now' : i < step ? 'done' : 'next'} className="pipe-step" style={{ '--i': i } as CSSProperties}>
              <h4 className="pipe-head">
                <button
                  ref={(el) => void (nodes.current[i] = el)}
                  type="button"
                  aria-expanded={open}
                  aria-controls={`ai-step-${i}`}
                  onClick={() => choose(open ? -1 : i)}
                  className="pipe-button"
                >
                  <span className="pipe-name"><span className="pipe-number">{i + 1}</span> {stage.name}</span>
                  <span aria-hidden="true" className="pipe-node"><Icon size={22} strokeWidth={1.7} /></span>
                </button>
              </h4>
              <span aria-hidden="true" className="pipe-run">{[0, 1, 2].map((n) => <i key={n} style={{ '--n': n } as CSSProperties} />)}</span>
              <div id={`ai-step-${i}`} hidden={!open} className="chamber">
                <div className="chamber-scene"><svg viewBox="0 0 400 280" aria-hidden="true" className="flow-scene block w-full"><Scene /></svg></div>
                <p className="chamber-text">{stage.text}</p>
                <Team agents={stage.agents} skills={stage.skills} />
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
