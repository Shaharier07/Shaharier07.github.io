import type { CSSProperties, ReactNode } from 'react';
import type { AreaId } from '../../data/marketplace';
import { Flow } from '../Flow';

/** One small moving drawing per testing area. Each stands for the kind of check, not for a result. */
const turn = (i: number) => ({ '--i': i }) as CSSProperties;
const Frame = ({ x, y = 12, w, h = 64, r = 8 }: { x: number; y?: number; w: number; h?: number; r?: number }) => <rect x={x} y={y} width={w} height={h} rx={r} className="project-screen" />;
const Lines = ({ d }: { d: string }) => <path d={d} className="project-screen-lines" />;
/** Lights up in turn. */
const Lit = ({ i, children }: { i: number; children: ReactNode }) => <g className="check-lit" style={turn(i)}>{children}</g>;

const toggle = (x: number, y: number, i: number) => (
  <g transform={`translate(${x} ${y})`}>
    <rect width="30" height="16" rx="8" className="check-dim" />
    <Lit i={i}><rect width="30" height="16" rx="8" className="check-warm" /></Lit>
    <circle cx="8" cy="8" r="5.500" className="check-knob" style={turn(i)} />
  </g>
);

const drawings: Record<AreaId, ReactNode> = {
  'admin-panel': (
    <>
      <Frame x={14} w={92} /><Lines d="M26 30H50M26 54H50" />{toggle(62, 22, 0)}<rect x="62" y="46" width="30" height="16" rx="8" className="check-dim" />
      <Flow d="M106 32C140 32 140 24 170 24" seconds={2} /><Flow d="M106 32C140 32 140 64 170 64" seconds={2} />
      <Frame x={170} y={6} w={56} h={34} />{toggle(183, 15, 1)}<Frame x={170} y={48} w={56} h={34} />{toggle(183, 57, 2)}
    </>
  ),
  'vendor-panel': (
    <>
      <Frame x={14} w={92} /><Frame x={134} w={92} /><path d="M120 6V82" className="check-wall" />
      <Lines d="M44 28H92M44 44H84M44 60H92M164 28H212M164 44H204M164 60H212" />
      {[28, 44, 60].map((y, i) => <g key={y}><Lit i={i}><circle cx="30" cy={y} r="5" className="check-warm" /></Lit><Lit i={i}><circle cx="150" cy={y} r="5" className="check-cool" /></Lit></g>)}
    </>
  ),
  'customer-app': (
    <>
      {[28, 98, 168].map((x) => <g key={x}><Frame x={x} y={4} w={44} h={80} r={10} /><Lines d={`M${x + 17} 12h10`} /></g>)}
      <Flow d="M72 44H98" tone="warm" count={1} seconds={1.6} /><Flow d="M142 44H168" tone="warm" count={1} seconds={1.6} />
      <rect x="37" y="24" width="26" height="22" rx="4" className="check-dim" /><Lit i={0}><rect x="37" y="24" width="26" height="22" rx="4" className="check-warm" /></Lit><Lines d="M39 56H61M39 68H53" />
      <Lines d="M108 32h5l4 18h14l4-12h-21" /><Lit i={1}><path d="M118 59h.01M130 59h.01" className="check-dots" /></Lit>
      <Lines d="M180 66C196 66 182 46 196 44" /><Lit i={2}><circle cx="196" cy="34" r="7" className="check-warm" /></Lit>
    </>
  ),
  inventory: (
    <>
      <Lines d="M22 44H218M22 80H218" />
      {[30, 68, 106, 144].map((x) => <rect key={x} x={x} y="54" width="28" height="24" rx="4" className="check-block" />)}
      {[30, 68, 106].map((x) => <rect key={x} x={x} y="18" width="28" height="24" rx="4" className="check-block" />)}
      <rect x="144" y="18" width="28" height="24" rx="4" className="check-slot" /><rect x="144" y="18" width="28" height="24" rx="4" className="check-warm check-leave" />
    </>
  ),
  lifecycle: (
    <>
      <Flow d="M26 32H214" tone="warm" seconds={4} count={1} /><Flow d="M88 32C104 32 104 68 124 68H150" active={false} />
      {[26, 88, 151, 214].map((x, i) => <g key={x}><circle cx={x} cy="32" r="10" className="check-node" /><Lit i={i}><circle cx={x} cy="32" r="5.500" className="check-warm" /></Lit></g>)}
      <circle cx="160" cy="68" r="10" className="check-node" /><Lit i={3}><path d="m156 64 8 8M164 64l-8 8" className="check-cross" /></Lit>
    </>
  ),
  gateway: (
    <>
      <Frame x={14} y={18} w={76} h={50} /><path d="M14 30H90V40H14Z" className="check-dim" /><rect x="24" y="50" width="16" height="9" rx="2" className="check-warm" />
      {[16, 44, 72].map((y, i) => <g key={y}><Flow d={`M90 43C130 43 130 ${y} 176 ${y}`} active={i === 0} tone="warm" seconds={2.200} /><circle cx="190" cy={y} r="11" className="check-node" /></g>)}
      <Lit i={0}><path d="m185 16 4 4 7-8" className="check-tick" /></Lit><Lit i={1}><path d="m186 40 8 8M194 40l-8 8" className="check-cross" /></Lit><Lit i={2}><path d="M185 72H195" className="check-cross" /></Lit>
    </>
  ),
  delivery: (
    <>
      <Lines d="M10 24H230M10 64H230M70 4V84M160 4V84" />
      <Flow d="M34 64H70V24H160V44H206" tone="warm" seconds={3.200} count={2} width={2.500} />
      <rect x="24" y="54" width="20" height="20" rx="4" className="check-block" /><path d="M206 52c-9-9-11-13-11-18a11 11 0 0 1 22 0c0 5-2 9-11 18Z" className="check-warm" /><circle cx="206" cy="34" r="4" className="check-hole" />
    </>
  ),
  api: (
    <>
      <Frame x={14} w={66} /><Lines d="M42 30c-8 0-2 13-10 14 8 1 2 14 10 14M52 30c8 0 2 13 10 14-8 1-2 14-10 14" />
      <Flow d="M84 32H156" seconds={1.800} /><Flow d="M156 56H84" tone="warm" seconds={1.800} />
      {[12, 34, 56].map((y, i) => <g key={y}><Frame x={160} y={y} w={66} h={18} r={5} /><Lit i={i}><circle cx="172" cy={y + 9} r="3.500" className="check-cool" /></Lit><Lines d={`M186 ${y + 9}h28`} /></g>)}
    </>
  ),
  roles: (
    <>
      {[0, 1, 2, 3].map((r) => (
        <g key={r}>
          <circle cx="42" cy={14 + r * 20} r="7" className={r ? 'check-block' : 'check-warm'} />
          {[0, 1, 2, 3].map((c) => {
            const open = r === 0 || c === r;
            const cell = <rect x={74 + c * 38} y={7 + r * 20} width="30" height="14" rx="4" className={open ? 'check-cool' : 'check-slot'} />;
            return open ? <Lit key={c} i={r}>{cell}</Lit> : <g key={c}>{cell}</g>;
          })}
        </g>
      ))}
    </>
  ),
  platforms: (
    <>
      <Frame x={14} y={8} w={98} h={62} /><Lines d="M48 80H78" /><Frame x={128} y={16} w={48} h={64} /><Frame x={194} y={24} w={30} h={56} />
      {[[63, 39], [152, 48], [209, 52]].map(([x, y]) => <Lit key={x} i={1}><path d={`m${x - 8} ${y} 6 6 11-13`} className="check-tick" /></Lit>)}
    </>
  ),
  regression: (
    <>
      <Lines d="M20 44H220" />
      {[16, 52, 88, 124, 160, 196].map((x, i) => <rect key={x} x={x} y="30" width="28" height="28" rx="6" className={i === 2 ? 'check-warm' : 'check-block'} />)}
      <path d="M10 14V74" className="check-sweep" />
    </>
  ),
  functional: (
    <>
      <Frame x={86} y={14} w={68} h={60} /><Lines d="M104 34H136M104 54H124" />
      <Flow d="M40 28H86" count={1} seconds={1.600} /><Flow d="M154 28H200" count={1} seconds={1.600} /><Flow d="M40 60H86" tone="warm" count={1} seconds={1.600} />
      <circle cx="28" cy="28" r="9" className="check-cool" /><path d="m22 54 12 12M34 54 22 66" className="check-cross" />
      <Lit i={1}><circle cx="212" cy="28" r="9" className="check-cool" /></Lit><Lit i={2}><path d="M164 60h34M206 60h.01" className="check-cross" /></Lit>
    </>
  ),
};

export const Check = ({ id }: { id: AreaId }) => <svg viewBox="0 0 240 88" aria-hidden="true" className="check-drawing">{drawings[id]}</svg>;
