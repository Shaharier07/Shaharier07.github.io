import { Flow } from '../Flow';
import type { Chart } from '../journey/wires';

type Props = {
  /** Where everything really is on the page, from `useSpots`: `text-0`, `icon-0` and so on, and the `hub` of the form. */
  chart: Chart;
  ways: number;
  lit: number;
  /** Goes up by one for every message that leaves. */
  runs: number;
};

/**
 * The lines from the ways to reach me to the form. Each one starts beside its text, goes through the middle of its icon and ends
 * in the middle of the hub. On phones the icons stand above the hub, and one line runs straight down through them.
 */
export function Lines({ chart: { width, height, at }, ways, lit, runs }: Props) {
  const { hub } = at;
  const icons = Array.from({ length: ways }, (_, i) => at[`icon-${i}`]);
  const stacked = Math.abs(hub.x - icons[0].x) < icons[0].w;
  const bend = (hub.x - icons[0].x) * 0.55;
  const toHub = ({ x, y }: { x: number; y: number }) =>
    stacked ? `M${x} ${y}V${hub.y}` : `M${x} ${y}C${x + bend} ${y} ${hub.x - bend} ${hub.y} ${hub.x} ${hub.y}`;
  const back = stacked
    ? `M${hub.x} ${hub.y}V${icons[0].y}`
    : `M${hub.x} ${hub.y}C${hub.x - bend} ${hub.y} ${icons[0].x + bend} ${icons[0].y} ${icons[0].x} ${icons[0].y}`;
  const tone = (i: number) => (i ? 'cool' : 'warm');

  return (
    <svg viewBox={`0 0 ${width} ${height}`} aria-hidden="true" className="reach-lines appear">
      {stacked ? (
        <>
          <path d={toHub(icons[0])} className="reach-trunk" />
          {lit >= 0 && <Flow key={lit} d={toHub(icons[lit])} tone={tone(lit)} count={2} seconds={2.8} />}
        </>
      ) : icons.map((icon, i) => {
        const text = at[`text-${i}`];
        const from = Math.round(text.x + text.w / 2 + 10);
        return <Flow key={i} d={`M${from} ${icon.y}H${icon.x}${toHub(icon).slice(toHub(icon).indexOf('C'))}`} tone={tone(i)} count={2} seconds={3.2} active={lit === i} />;
      })}
      {/* A message on its way out: from the form to the email icon */}
      {runs > 0 && <path key={runs} d={back} pathLength={100} className="reach-run" />}
    </svg>
  );
}
