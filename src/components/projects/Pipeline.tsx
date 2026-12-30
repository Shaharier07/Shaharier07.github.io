import type { CSSProperties, ReactNode } from 'react';
import { frameworkLayers } from '../../data/automation';
import { Flow } from '../Flow';
import { Labels, Token, type Place, type Point, type SceneProps } from './kit';

/** A sheet of glass that stands across the light. Its content is drawn flat and turned with it. */
function Pane({ x, y, w, h, turn = 0.48, on, children }: { x: number; y: number; w: number; h: number; turn?: number; on: boolean; children?: ReactNode }) {
  return (
    <g className="project-pane-stand" data-on={on}>
      <g transform={`matrix(1 ${-turn} 0 1 ${x} ${y + (w * turn) / 2})`}>
        <path d={`M${w} 0l5 3v${h}l-5 -3Z`} className="project-pane-side" />
        <rect width={w} height={h} rx="5" className="project-pane" />
        {children}
      </g>
    </g>
  );
}
const Lines = ({ d }: { d: string }) => <path d={d} className="project-screen-lines" />;
const Key = ({ d }: { d: string }) => <path d={d} className="project-pane-key" />;

/** What the four written layers hold, on a sheet of 74 by 200. */
const sheets: ReactNode[] = [
  <><Lines d="M14 26H48M14 58H60M14 82H60M14 106H44M14 146H60M14 170H50" /><Key d="M14 38H26" /></>,
  <><Lines d="M34 40H60M34 100H60M34 160H56M34 56H50M34 116H48" /><Key d="M14 40H24M14 100H24M14 160H24" /></>,
  <><Lines d="M34 60H56M34 80H62M34 100H50M34 120H58" /><Key d="M26 36c-10 0-2 58-12 64 10 6 2 64 12 64" /></>,
  <><Lines d="M12 34H62M18 66H40M18 134H44M18 158H34" /><Key d="M46 90h14v14H46ZM53 82v6M53 106v6M38 97h6M62 97h6" /></>,
];

/** The devices of a lane, centred on a point of the light. */
const lanes = ['Web', 'Mobile', 'API'] as const;
const Devices = ({ lane, at: [x, y], on }: { lane: (typeof lanes)[number]; at: Point; on: boolean }) => (
  <>
    {lane === 'Web' && [0, 1, 2].map((i) => <Pane key={i} x={x - 58 + i * 38} y={y - 27} w={42} h={54} on={on}><Lines d="M7 10H12M18 10H35M8 27H34M8 40H24" /></Pane>)}
    {lane === 'Mobile' && [0, 1].map((i) => <Pane key={i} x={x - 38 + i * 42} y={y - 30} w={30} h={60} on={on}><Lines d="M11 8H19M7 24H22M7 37H17" /></Pane>)}
    {lane === 'API' && <Pane x={x - 34} y={y - 27} w={66} h={54} on={on}><Lines d="M26 13c-10 0-3 13-11 14 8 1 1 14 11 14M40 13c10 0 3 13 11 14-8 1-1 14-11 14" /></Pane>}
  </>
);

type Bench = {
  size: Point;
  pane: { x: number; y: number; step: number; scale: number };
  /** Where the light runs into the split, and where the lanes come together again. */
  into: string;
  split: (lane: number) => string;
  join: (lane: number) => string;
  devices: Point[];
  report: { x: number; y: number };
};

const lanesAt = [54, 172, 290];
/** On a wide page the light runs from left to right. */
const wide: Bench = {
  size: [1160, 396],
  pane: { x: 12, y: 72, step: 117, scale: 1 },
  into: 'M0 172H492',
  split: (i) => `M492 172C552 172 530 ${lanesAt[i]} 590 ${lanesAt[i]}H985`,
  join: (i) => `M985 ${lanesAt[i]}C1035 ${lanesAt[i]} 1015 172 1062 172`,
  devices: lanesAt.map((y): Point => [650, y]),
  report: { x: 1066, y: 72 },
};
/** On a phone it turns, falls through the three lanes and lands in the report. */
const narrow: Bench = {
  size: [360, 600],
  pane: { x: 8, y: 14, step: 82, scale: 0.6 },
  into: 'M0 74H322a22 22 0 0 1 22 22v44a22 22 0 0 1 -22 22H180',
  split: (i) => `M180 162C180 206 ${60 + i * 120} 176 ${60 + i * 120} 222V300`,
  join: (i) => `M${60 + i * 120} 410C${60 + i * 120} 446 180 420 180 462`,
  devices: [[60, 262], [180, 262], [300, 262]],
  report: { x: 146, y: 462 },
};

function Drawing({ bench: b, step, className }: { bench: Bench; step: number; className: string }) {
  const running = step === 4;
  const done = step === 5;
  const stop = (i: number): Point => [b.pane.x + i * b.pane.step + 37 * b.pane.scale, b.pane.y + 100 * b.pane.scale];
  return (
    <svg viewBox={`0 0 ${b.size.join(' ')}`} aria-hidden="true" className={className}>
      <Flow d={b.into} tone="warm" count={3} seconds={5} width={2} active={step < 5} />
      {lanes.map((lane, i) => (
        <g key={lane}>
          <Flow d={b.split(i)} tone="warm" count={2} seconds={3} width={2} active={running} />
          <Flow d={b.join(i)} tone={done ? 'warm' : 'cool'} count={2} seconds={1.6} width={2} active={running || done} />
          <Devices lane={lane} at={b.devices[i]} on={running} />
        </g>
      ))}
      {sheets.map((sheet, i) => (
        <g key={i} transform={`translate(${b.pane.x + i * b.pane.step} ${b.pane.y}) scale(${b.pane.scale})`}>
          <Pane x={0} y={0} w={74} h={200} on={step === i}>{sheet}</Pane>
        </g>
      ))}
      <g transform={`translate(${b.report.x} ${b.report.y}) scale(${b === wide ? 1 : 0.62})`}>
        <Pane x={0} y={0} w={86} h={200} on={done}>
          <Lines d="M14 28H56M34 62H70M34 86H62M34 110H70" /><Key d="M14 62H22M14 86H22M14 110H22M48 152H64V168H48Z" />
          <rect x="14" y="136" width="58" height="42" rx="5" className="project-screen-dot" />
        </Pane>
      </g>
      {step < 4 && <Token points={[stop(Math.max(0, step - 1)), stop(step)]} seconds={0.9} />}
    </svg>
  );
}

/** The light of a test: through the four written layers, into the three kinds of run, and together again in one report. */
export function Pipeline(props: SceneProps) {
  const places: Place[] = [...[0, 1, 2, 3].map((i): Place => [(49 + i * 117) / 1160, 0.92]), [650 / 1160, 0.92], [1109 / 1160, 0.92]];
  return (
    <div className="pipeline project-picture mx-auto max-w-[30rem] @min-[44rem]:max-w-none">
      <div className="relative">
        <Drawing bench={wide} step={props.step} className="pipeline-wide" />
        <Drawing bench={narrow} step={props.step} className="pipeline-narrow" />
        {lanes.map((lane, i) => {
          const l = frameworkLayers.find((x) => x.layer === lane)!;
          const at = { '--x': `${((60 + i * 120) / 360) * 100}%`, '--wy': `${(lanesAt[i] / 396) * 100}%` };
          return (
            <p key={lane} className="pipeline-lane" data-on={props.step === 4} style={at as CSSProperties}>
              <span><span className="pipeline-layer">{l.layer}</span> <span className="pipeline-tool">{l.tool}</span></span>
              <span className="pipeline-runs">{l.runs}</span>
            </p>
          );
        })}
      </div>
      <Labels {...props} places={places} />
    </div>
  );
}
