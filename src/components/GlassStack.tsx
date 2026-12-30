import { agentCount, agentPhases } from '../data/ai';

const plate = { cx: 112, width: 206, height: 78, first: 46, gap: 36 };
const viewHeight = plate.first * 2 + plate.gap * (agentPhases.length - 1);
const centre = (i: number) => plate.first + i * plate.gap;

/** The nine testing phases as a stack of glass plates. Each bead on a plate is one agent. */
export const GlassStack = () => (
  <figure className="@container w-full self-center">
    <figcaption className="mb-4 text-muted">{agentCount - 1} specialist agents in nine phases, one bead each</figcaption>
    <div className="relative">
      <svg viewBox={`0 0 224 ${viewHeight}`} aria-hidden="true" className="block w-1/2 overflow-visible">
        <defs>
          <linearGradient id="plate-fill" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="var(--ink)" stopOpacity=".26" />
            <stop offset="1" stopColor="var(--accent)" stopOpacity=".05" />
          </linearGradient>
          <linearGradient id="plate-edge" x1="0" y1="0" x2="1" y2=".6">
            <stop offset="0" stopColor="var(--ink)" stopOpacity=".95" />
            <stop offset=".5" stopColor="var(--ink)" stopOpacity=".2" />
            <stop offset="1" stopColor="var(--accent)" stopOpacity=".9" />
          </linearGradient>
          <radialGradient id="plate-bead" cx=".35" cy=".3">
            <stop offset="0" stopColor="#fff" />
            <stop offset=".5" stopColor="var(--warm)" />
            <stop offset="1" stopColor="#a5521d" />
          </radialGradient>
        </defs>
        {agentPhases.map((p, i) => ({ p, cy: centre(i) })).reverse().map(({ p, cy }) => {
          const [l, t, r, b] = [plate.cx - plate.width / 2, cy - plate.height / 2, plate.cx + plate.width / 2, cy + plate.height / 2];
          const rows = Math.ceil(p.agents.length / 4);
          return (
            <g key={p.name}>
              <path d={`M${l} ${cy}L${plate.cx} ${b}L${r} ${cy}v5L${plate.cx} ${b + 5}L${l} ${cy + 5}Z`} fill="var(--accent)" fillOpacity=".2" />
              <path d={`M${plate.cx} ${t}L${r} ${cy}L${plate.cx} ${b}L${l} ${cy}Z`} fill="url(#plate-fill)" stroke="url(#plate-edge)" strokeLinejoin="round" />
              {p.agents.map((name, k) => {
                // Beads sit on the front of the plate, the part that the plate above leaves visible.
                const row = Math.floor(k / 4);
                const inRow = Math.min(4, p.agents.length - row * 4);
                const x = plate.cx + ((k % 4) - (inRow - 1) / 2) * 17;
                const y = cy + (rows === 1 ? 17 : 10 + row * 13);
                return <circle key={name} cx={x} cy={y} r="4.200" fill="url(#plate-bead)" />;
              })}
            </g>
          );
        })}
      </svg>
      <ol className="text-xs font-stretch-extra-condensed @[15.5rem]:text-[0.8125rem] @[20rem]:font-stretch-semi-condensed @[25rem]:text-base">
        {agentPhases.map((p, i) => (
          <li
            key={p.name}
            style={{ top: `${(centre(i) / viewHeight) * 100}%` }}
            className="absolute right-0 left-[51%] flex -translate-y-1/2 items-baseline gap-2 leading-tight whitespace-nowrap"
          >
            <span className="font-semibold">{p.name}</span>
            <span className="ml-auto text-muted tabular-nums"><span className="sr-only">, agents: </span>{p.agents.length}</span>
          </li>
        ))}
      </ol>
    </div>
  </figure>
);
