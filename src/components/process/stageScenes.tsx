import type { ReactNode } from 'react';
import { at, Bar, Bead, Label, Send, Sheet, Tick } from './draw';

/** The requirements are read from top to bottom. Each part is marked and named, and the part that is missing stands out. */
const Requirements = () => (
  <>
    <Sheet x={22} y={18} w={168} h={244} />
    {['Roles', 'Modules', 'Business rules', 'Gaps'].map((name, i) => {
      const y = 58 + i * 56;
      const gap = i === 3;
      return (
        <g key={name} className={gap ? 'tone-warm' : 'tone-cool'}>
          <Bar x={40} y={y - 9} w={gap ? 62 : 126 - i * 12} />
          {gap ? <rect x="38" y={y + 2} width="134" height="18" rx="6" className="s-pop d-line" strokeDasharray="4 5" style={at(2.7)} /> : <Bar x={40} y={y + 9} w={84 + i * 14} />}
          {!gap && <Bar x={40} y={y - 9} w={126 - i * 12} className="d-bar-lit s-show" />}
          <Send d={`M${gap ? 172 : 190} ${gap ? y + 11 : y}H232`} tone={gap ? 'warm' : 'cool'} start={0.75 + i * 0.6} seconds={0.6} />
          <Label x={242} y={(gap ? y + 11 : y) + 6} start={1.1 + i * 0.6}>{name}</Label>
        </g>
      );
    })}
    <g className="s-scan">
      <rect x="22" y="18" width="168" height="26" fill="url(#scan)" />
      <path d="M14 44H198" className="d-line tone-cool" />
    </g>
    <defs>
      <linearGradient id="scan" x2="0" y2="1" className="tone-cool"><stop stopColor="currentColor" stopOpacity="0" /><stop offset="1" stopColor="currentColor" stopOpacity="0.35" /></linearGradient>
    </defs>
  </>
);

/** From the risk, the four kinds of test cases branch off. */
const Cases = () => (
  <>
    <path d="M62 92l48 48-48 48-48-48z" className="d-layer tone-warm" />
    <g className="tone-warm">{[0, 1, 2].map((i) => <rect key={i} x={44 + i * 14} y={150 - i * 10} width="8" height={8 + i * 10} rx="2" className="d-solid s-pop" style={at(0.2 + i * 0.2)} />)}</g>
    <Label x={62 - 21} y={216}>Risk</Label>
    {['Positive', 'Negative', 'Boundary', 'Edge'].map((name, i) => {
      const y = 44 + i * 64;
      return (
        <g key={name}>
          <Send d={`M110 140C150 140 140 ${y} 196 ${y}`} start={0.8 + i * 0.45} />
          <g className="s-pop" style={at(1.5 + i * 0.45)}>
            <Sheet x={196} y={y - 23} w={62} h={46} />
            {i === 0 && <path d={`M214 ${y + 1}l8 9 16-19`} className="d-line tone-pass" />}
            {i === 1 && <path d={`M217 ${y - 10}l20 20m0-20l-20 20`} className="d-line tone-fail" />}
            {i === 2 && <g className="tone-cool"><path d={`M208 ${y}h38M227 ${y - 12}v24`} className="d-line" /><circle cx="227" cy={y} r="5" className="d-solid" /></g>}
            {i === 3 && <g className="tone-warm"><path d={`M210 ${y - 10}h24v20h-24z`} className="d-line" /><circle cx="243" cy={y - 12} r="4.5" className="d-solid" /></g>}
          </g>
          <Label x={270} y={y + 6} start={1.7 + i * 0.45}>{name}</Label>
        </g>
      );
    })}
  </>
);

/** A real browser: the pointer goes from page to page, uses each one, and the page is ticked off. One is still to come. */
const screens = [[40, 74], [158, 74], [276, 74], [276, 172], [158, 172], [40, 172]] as const;
const Explore = () => (
  <>
    <rect x="12" y="14" width="376" height="252" rx="14" className="d-sheet" />
    <path d="M12 48H388" className="d-sheet" />
    {[30, 45, 60].map((x) => <circle key={x} cx={x} cy="31" r="4" className="d-idle" />)}
    <rect x="80" y="22" width="290" height="18" rx="9" className="d-idle" />
    {screens.slice(1).map(([x, y], i) => {
      const [fromX, fromY] = screens[i];
      const sideways = fromY === y;
      const d = sideways ? `M${x > fromX ? fromX + 84 : fromX} ${fromY + 32}H${x > fromX ? x : x + 84}` : `M${x + 42} ${fromY + 64}V${y}`;
      return i < 4 ? <Send key={i} d={d} start={0.9 + i * 0.75} seconds={0.45} /> : <path key={i} d={d} className="d-dashed" />;
    })}
    {screens.map(([x, y], i) => {
      const last = i === 5;
      return (
        <g key={i}>
          <rect x={x} y={y} width="84" height="64" rx="7" className={last ? 'd-dashed' : 'd-sheet'} />
          <Bar x={x + 10} y={y + 16} w={i % 2 ? 40 : 30} />
          <Bar x={x + 10} y={y + 29} w={i % 2 ? 26 : 46} />
          <rect x={x + 10} y={y + 42} width="30" height="12" rx="6" className={last ? 'd-idle' : 'd-solid tone-cool'} />
          {!last && <Tick x={x + 78} y={y + 4} r={10} start={0.75 + i * 0.75} />}
        </g>
      );
    })}
    <g className="s-tour"><path d="M0 0l17 7-7 3-3 8z" className="d-pointer" /></g>
  </>
);

const shape = (kind: number, x: number, y: number, className: string) =>
  kind === 0 ? <circle cx={x} cy={y} r="9" className={className} />
    : kind === 1 ? <rect x={x - 8} y={y - 8} width="16" height="16" rx="3" className={className} />
      : kind === 2 ? <path d={`M${x} ${y - 10}l10 18h-20z`} className={className} />
        : <path d={`M${x} ${y - 11}l11 11-11 11-11-11z`} className={className} />;

/** Every problem looks alike at first. Each goes to its own lane, and a second copy of the same bug is dropped. */
const Sort = () => (
  <>
    {[0, 2, 1, 0, 3].map((kind, i) => <g key={i} className="s-rise" style={at(i * 0.1)}>{shape(kind, 28, 52 + i * 44, 'd-idle')}</g>)}
    <path d="M44 140H78" className="d-dashed" />
    <circle cx="116" cy="140" r="38" className="d-glow tone-cool" />
    <circle cx="112" cy="136" r="20" className="d-orb" />
    <path d="M127 151l17 17" className="d-strong tone-cool" />
    {['Bug', 'Script', 'Data', 'Environment'].map((name, i) => {
      const y = 40 + i * 66;
      return (
        <g key={name}>
          <Send d={`M154 140C186 140 176 ${y} 222 ${y}`} tone={i ? 'cool' : 'warm'} start={0.6 + i * 0.5} />
          <g className={`s-pop ${i ? 'tone-cool' : 'tone-warm'}`} style={at(1.35 + i * 0.5)}>{shape(i, 240, y, 'd-solid')}</g>
          <Label x={266} y={y + 6} start={1.45 + i * 0.5}>{name}</Label>
        </g>
      );
    })}
    <g className="s-merge tone-warm"><circle cx="240" cy="40" r="15" className="d-line" strokeDasharray="4 5" /></g>
  </>
);

const Screen = () => (
  <>
    <rect x="1" y="1" width="202" height="146" rx="10" className="d-sheet" />
    <path d="M1 28H203" className="d-sheet" />
    <circle cx="15" cy="15" r="4" className="d-idle" /><Bar x={28} y={15} w={54} />
    <Bar x={16} y={48} w={88} /><Bar x={16} y={64} w={64} />
    <rect x="16" y="82" width="64" height="48" rx="6" className="d-idle" />
    <rect x="104" y="100" width="84" height="24" rx="12" className="d-idle" /><Bar x={120} y={112} w={88} className="d-bar-lit tone-fail" />
  </>
);

/** The first screenshot stays as it is. The remarks go on a copy. */
const Evidence = () => (
  <>
    <g transform="translate(14 34)"><Screen /></g>
    <Label x={16} y={24}>Original</Label>
    <g className="s-copy">
      <g transform="translate(182 90)"><Screen /></g>
    </g>
    <g className="tone-warm">
      <rect x="276" y="180" width="118" height="46" rx="12" pathLength={1} className="s-draw d-line d-mark" style={at(1.5, { '--for': '900ms' })} />
      <path d="M232 262C262 266 288 254 300 234m-13 5l13-5 3 14" pathLength={1} className="s-draw d-line d-mark" style={at(2.4)} />
    </g>
    <Label x={84} y={268} start={1.1}>Annotated copy</Label>
  </>
);

/** Saved runs next to each other. An old issue is followed from run to run until its retest, and new changes stand out. */
const History = () => (
  <>
    {[18, 148, 278].map((x, i) => (
      <g key={x} className="s-drop" style={at(0.1 + i * 0.7)}>
        <Sheet x={x} y={24} w={104} h={190} className={i === 2 ? 'd-sheet-now' : ''} />
        <Bar x={x + 16} y={44} w={48} />
        {[76, 112, 148, 184].map((y, row) => row !== 1 && <g key={y}><circle cx={x + 24} cy={y} r="5" className="d-idle" /><Bar x={x + 40} y={y} w={[44, 0, 36, 48][row]} /></g>)}
        {i < 2 && <><Bead x={x + 24} y={112} tone="warm" /><Bar x={x + 40} y={112} w={40} /></>}
        {i === 2 && <Bar x={x + 44} y={112} w={40} />}
      </g>
    ))}
    <Send d="M94 126C120 140 140 134 164 118" tone="warm" start={1.9} seconds={0.6} />
    <Send d="M224 126C250 140 268 134 290 120" tone="warm" start={2.5} seconds={0.6} />
    <Tick x={302} y={112} r={11} start={3.1} />
    <rect x="290" y="137" width="84" height="22" rx="7" className="s-pop d-line tone-cool" style={at(3.5)} />
    <Label x={18} y={248}>Earlier runs</Label>
    <Label x={278} y={248} start={1.6}>This run</Label>
  </>
);

/** Four results come together on one page, and the assessment closes it. */
const Report = () => (
  <>
    {['Results', 'Bugs', 'Blockers', 'Gaps'].map((name, i) => {
      const y = 44 + i * 46;
      const tone = i === 0 ? 'pass' : i === 3 ? 'cool' : 'warm';
      return (
        <g key={name}>
          <Label x={104} y={y + 6} end>{name}</Label>
          <Send d={`M116 ${y}H206`} tone={tone} start={0.3 + i * 0.5} />
          <g className={`s-rise tone-${tone}`} style={at(0.95 + i * 0.5)}>
            <rect x="222" y={y - 15} width="146" height="30" rx="7" className="d-glow" />
            <circle cx="238" cy={y} r="5" className="d-solid" /><Bar x={254} y={y} w={[92, 64, 78, 50][i]} />
          </g>
        </g>
      );
    })}
    <rect x="206" y="14" width="178" height="252" rx="12" className="d-outline" />
    <g className="s-rise" style={at(3)}>
      <path d="M222 212H368" className="d-dashed" />
      <circle cx="236" cy="238" r="9" className="d-line tone-cool" /><path d="M232 238l3 4 6-7" className="d-line tone-cool" />
      <Label x={256} y={244}>Readiness</Label>
    </g>
  </>
);

/** One drawing for each stage, in the order of `aiWorkflow`. */
export const stageScenes: (() => ReactNode)[] = [Requirements, Cases, Explore, Sort, Evidence, History, Report];
