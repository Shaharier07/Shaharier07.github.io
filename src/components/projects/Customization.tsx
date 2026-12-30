import { Flow } from '../Flow';
import { Box, Labels, Part, Screen, iso, path, type SceneProps } from './kit';

const cell = 84;
const module = 72;
const seat = (column: number, row: number) => [12 + column * cell, 12 + row * cell] as const;
const slot = seat(1, 1);
const diamond = (z: number) => `${path(iso(slot[0], slot[1], z), iso(slot[0] + module, slot[1], z), iso(slot[0] + module, slot[1] + module, z), iso(slot[0], slot[1] + module, z))}Z`;
/** How high the custom part hangs over its place in each stage. */
const height = [84, 46, 0, 58, 0];

/** The ring around the product: in from the client on the left, round again with every issue, out on the right. */
const ring = { in: 'M4 250H74A246 142 0 0 1 320 108', on: 'M320 108A246 142 0 0 1 566 250', back: 'M566 250A246 142 0 0 1 320 392A246 142 0 0 1 74 250', out: 'M566 250H636' };

/** A finished product with one part made for the client, on its way from the request to the delivery. */
export function Customization(props: SceneProps) {
  const { step } = props;
  const requested = step === 0;
  return (
    <div className="project-picture">
      <svg viewBox="0 0 640 470" aria-hidden="true" className="block w-full overflow-visible">
        <Flow d={ring.in} tone="warm" active={step < 2} count={3} seconds={4} width={2} />
        <Flow d={ring.on} tone="warm" active={step === 2} count={3} seconds={3} width={2} />
        <Flow d={ring.back} active={step === 3} count={4} seconds={5} width={2} />
        <Flow d={ring.out} tone="pass" active={step === 4} count={2} seconds={1.4} width={2} />

        <g transform="translate(284 146)">
          <Part on={step === 4}>
            <Box at={[0, 0, -14]} size={[264, 180, 14]} />
            <path d={diamond(0)} className="custom-slot" />
            {[[0, 0], [1, 0], [0, 1], [2, 0]].map(([c, r]) => (
              <Part key={`${c}${r}`} on={step === 4 || (step === 2 && c + r < 3)}>
                <Box at={[...seat(c, r), 0]} size={[module, module, 14]} />
                <path className="project-screen-lines" d={path(iso(seat(c, r)[0] + 14, seat(c, r)[1] + 26, 14), iso(seat(c, r)[0] + 44, seat(c, r)[1] + 26, 14)) + path(iso(seat(c, r)[0] + 14, seat(c, r)[1] + 46, 14), iso(seat(c, r)[0] + 58, seat(c, r)[1] + 46, 14))} />
              </Part>
            ))}
            {[0, 14].map((z) => <path key={z} d={`M${iso(slot[0] + (z ? 0 : module), slot[1] + module).join(' ')}v-92`} className="custom-guide" data-on={height[step] > 0} />)}
            <g className="custom-part" data-ghost={requested} style={{ transform: `translateY(${-height[step]}px)` }}>
              <Box at={[...slot, 0]} size={[module, module, 14]} tone="warm" />
              <Box at={[slot[0] + 14, slot[1] + 14, 14]} size={[30, 44, 12]} tone="warm" />
            </g>
            <Part on={step === 4 || step === 2}>
              <Box at={[...seat(2, 1), 0]} size={[module, module, 14]} />
            </Part>
            {step === 2 && <path d={`${path(iso(82, 132, 16), iso(98, 132, 16))}${path(iso(166, 132, 16), iso(182, 132, 16))}${path(iso(132, 82, 16), iso(132, 98, 16))}`} className="custom-joint" />}
          </Part>
        </g>

        <Part on={requested}>
          <Screen x={8} y={138} w={76} h={92} lines="M13 18H48M13 34H60">
            <path d="M38 46 62 59 38 72 14 59Z" className="custom-wish" />
          </Screen>
        </Part>
        <Part on={step === 2}>
          <Screen x={536} y={70} w={70} h={50} r={6} lines="M12 16H40M12 30H52" /><Screen x={614} y={66} w={26} h={54} r={6} lines="M8 16H18M8 28H14" />
        </Part>
        <Part on={step === 4}>
          <g transform="translate(602 178)">
            <Box at={[0, 0, 0]} size={[34, 34, 26]} tone={step === 4 ? 'cool' : undefined} /><path d="m-10 6 7 7 14-14" transform="translate(-1 -14)" className="check-tick" />
          </g>
        </Part>
      </svg>
      <Labels {...props} places={[[0.1, 0.62], [0.42, 0.2], [0.8, 0.31], [0.5, 0.875], [0.92, 0.62]]} />
    </div>
  );
}
