import { CornerLeftUp } from 'lucide-react';
import { useState, type CSSProperties } from 'react';
import { releaseStages } from '../../data/leadership';
import { useCycle } from '../../hooks/useCycle';
import { useLive } from '../../hooks/useLive';

const count = releaseStages.length;
const DECIDE = 3;
const round = (value: number) => Math.round(value * 1000) / 1000;
/** The place of a stage on the ring, for a radius of 1. The first stage is at the top. */
const place = (i: number) => {
  const angle = ((i / count) * 360 - 90) * (Math.PI / 180);
  return { x: round(Math.cos(angle)), y: round(Math.sin(angle)) };
};
/** A piece of the ring with radius 200, between two angles counted from the top. */
const arc = (from: number, to: number) => {
  const at = (deg: number) => `${round(200 * Math.sin((deg * Math.PI) / 180))} ${round(-200 * Math.cos((deg * Math.PI) / 180))}`;
  return `M${at(from)}A200 200 0 0 1 ${at(to)}`;
};

/** What has to be there before the gate opens, from the stages before it. */
const inputs = ['Scope is set', 'Cases are reviewed', 'Progress is known'];

/** The gate of the release decision. Its lamps come on as the stages before it are passed, and with the last one it opens. */
const Gate = ({ step }: { step: number }) => {
  const open = step >= DECIDE;
  return (
    <div className="gate" data-open={open}>
      <svg viewBox="0 0 200 132" aria-hidden="true" className="gate-drawing">
        <path d="M44 126V52a56 46 0 0 1 112 0v74z" className="gate-light" />
        <path d="M84 126l12-52h8l12 52z" className="gate-way" />
        <g className="gate-doors">
          <path d="M44 126V52a56 46 0 0 1 55-46v120z" className="gate-door" />
          <path d="M156 126V52a56 46 0 0 0-55-46v120z" className="gate-door gate-door-right" />
        </g>
        <path d="M36 126V52a64 52 0 0 1 128 0v74M20 126H180" className="gate-frame" />
      </svg>
      <div>
        <p className="font-bold">Quality gate</p>
        <ul className="gate-inputs">
          {inputs.map((name, i) => <li key={name} data-on={step >= i}><span aria-hidden="true" />{name}</li>)}
        </ul>
      </div>
    </div>
  );
};

/** The five stages of a release as a loop: a light goes round, the gate waits for what it needs, and what was learned goes back into the plan. */
export function ReleaseLoop() {
  const { ref, live } = useLive<HTMLDivElement>();
  const [held, setHeld] = useState(false);
  const [step, choose] = useCycle(count, live && !held, 4600);
  // The light only ever goes forward, so the turns add up instead of going back to zero.
  const [turn, setTurn] = useState(0);
  if (turn % count !== step) setTurn(turn + ((step - (turn % count) + count) % count));

  return (
    <div ref={ref} data-stage="" className="loop" data-step={step} onPointerEnter={(e) => setHeld(e.pointerType === 'mouse')} onPointerLeave={() => setHeld(false)}>
      <svg viewBox="-300 -300 600 600" aria-hidden="true" className="loop-ring">
        <circle r="200" className="loop-track" />
        {releaseStages.map((s, i) => {
          const at = place(i);
          const side = Math.sign(Math.round(at.x));
          return (
            <g key={s.name} data-on={step === i}>
              {i < count - 1 && <path d={arc(i * 72 + 31, i * 72 + 41)} className="loop-arrow" markerEnd="url(#loop-tip)" />}
              <path d={i === 0 ? 'M0 -246V-300' : `M${side * (Math.abs(at.x) * 200 + 46)} ${at.y * 200}H${side * 300}`} className="loop-leader" />
            </g>
          );
        })}
        <path d="M-129 112C-136 62 -116 4 -74 0" className="loop-to-gate" data-on={step >= DECIDE} />
        {/* From the last stage back into the first. */}
        <path d={arc(302, 345)} className="loop-return" data-on={step === count - 1} markerEnd="url(#loop-tip-warm)" />
        <g className="loop-light" style={{ transform: `rotate(${turn * 72}deg)` }}>
          <path d={arc(-62, 0)} stroke="url(#loop-tail)" className="loop-tail" />
          <circle cy="-200" r="9" fill="url(#light-warm)" />
        </g>
        <defs>
          <linearGradient id="loop-tail" gradientUnits="userSpaceOnUse" x1="-176" y1="-94" x2="0" y2="-200" className="tone-warm"><stop stopColor="currentColor" stopOpacity="0" /><stop offset="1" stopColor="currentColor" /></linearGradient>
          {['loop-tip', 'loop-tip-warm'].map((id) => (
            <marker key={id} id={id} viewBox="-6 -6 12 12" markerWidth="16" markerHeight="16" markerUnits="userSpaceOnUse" orient="auto"><path d="M-4 -5L3 0L-4 5" className={id} /></marker>
          ))}
        </defs>
      </svg>
      <span aria-hidden="true" className="loop-back" data-on={step === count - 1}><i /></span>
      <ol>
        {releaseStages.map((stage, i) => {
          const { x, y } = place(i);
          return (
            <li key={stage.name} data-now={step === i} data-done={i < step} className="loop-stage" style={{ '--x': x, '--y': y } as CSSProperties}>
              <h3 className="loop-name"><button type="button" aria-pressed={step === i} onClick={() => choose(i)}><span aria-hidden="true" className="loop-dot" />{stage.name}</button></h3>
              <div className={`loop-text loop-text-${i}`}>
                <p className="loop-question">{stage.question}</p>
                <dl>
                  {stage.items.map((item) => <div key={item.name}><dt>{item.name}</dt><dd>{item.text}</dd></div>)}
                </dl>
                {i === count - 1 && <p className="loop-again"><CornerLeftUp size={18} aria-hidden="true" />Back into the next plan</p>}
              </div>
              {i === DECIDE && <Gate step={step} />}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
