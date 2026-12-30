import { Barcode } from 'lucide-react';
import { Flow } from '../Flow';
import { Box, Labels, Part, Screen, Wall, iso, path, type SceneProps } from './kit';

const items = [[0, 0], [1, 0], [2, 0], [3, 0], [0, 1], [1, 1], [2, 1], [3, 1]] as const;
/** The place on the shelf that the sold item came from. */
const sold = 7;

/** A sale at the counter, from the scanner to the shelf, with the two screens that have to agree about it. */
export function PointOfSale(props: SceneProps) {
  const { step } = props;
  const stock = step === 3;
  return (
    <div className="project-picture">
      <div className="relative">
        <svg viewBox="0 0 660 480" aria-hidden="true" className="block w-full overflow-visible">
          <g transform="translate(214 196)">
            {/* The shelf behind the counter */}
            <Part on={stock}>
              <Box at={[10, -112]} size={[196, 44, 10]} />
              {[0, 1].map((row) => (
                <g key={row}>
                  <Box at={[10, -112, 10 + row * 58]} size={[196, 6, 52]} />
                  {items.map(([column, r], i) => (r !== row ? null : i === sold
                    ? <g key={i} className="sale-sold" data-gone={stock}><Box at={[20 + column * 46, -100, 10 + row * 58]} size={[34, 28, 34]} tone="warm" /></g>
                    : <Box key={i} at={[20 + column * 46, -100, 10 + row * 58]} size={[34, 28, 34]} />))}
                  <Box at={[10, -112, 62 + row * 58]} size={[196, 44, 6]} />
                </g>
              ))}
            </Part>

            {/* The counter */}
            <Box at={[-20, 0]} size={[350, 112, 74]} />
            <path d={`${path(iso(-12, 26, 74), iso(150, 26, 74), iso(150, 86, 74), iso(-12, 86, 74))}Z`} className="project-road" />

            <Part on={step === 0}>
              <Box at={[84, 14, 74]} size={[12, 10, 66]} />
              <g className="sale-item" data-step={step}>
                <Box at={[34, 38, 74]} size={[34, 34, 34]} tone="warm" />
                <Wall at={[38, 72, 80]} h={20}><Barcode x={1} y={0} size={24} strokeWidth={2.2} color="#3a1804" /></Wall>
              </g>
              <path d={`${path(iso(90, 22, 128), iso(90, 88, 74), iso(90, 22, 74))}Z`} className="sale-beam" data-on={step === 0} />
              <Box at={[84, 88, 74]} size={[12, 10, 66]} /><Box at={[84, 14, 140]} size={[12, 84, 10]} />
            </Part>

            <Part on={step === 1}>
              <Box at={[184, 44, 74]} size={[44, 24, 10]} />
              <Wall at={[164, 58, 88]} h={74}>
                <rect width="100" height="74" rx="8" className="project-screen" />
                <path d="M14 19H54M14 35H44M14 51H50" className="project-screen-lines" />
                <rect x="66" y="14" width="22" height="18" rx="4" className="project-screen-dot" /><rect x="66" y="40" width="22" height="20" rx="4" className="project-screen-key" />
              </Wall>
              <Box at={[212, 82, 74]} size={[26, 22, 12]} />
              <g className="sale-card" data-on={step === 1}>
                <Wall at={[206, 100, 96]} h={26}><rect width="42" height="26" rx="4" fill="url(#project-warm)" /><path d="M0 7H42" stroke="#7d3c12" strokeWidth="4" /></Wall>
              </g>
            </Part>

            <Part on={step === 2}>
              <clipPath id="sale-slot"><path d={`${path(iso(262, 62, 94), iso(330, 62, 94))}V-120H50Z`} /></clipPath>
              <g clipPath="url(#sale-slot)"><g className="sale-receipt" data-out={step >= 2}>
                <Wall at={[276, 62, 86]} h={76}>
                  <path d="M0 0H40V72l-5 4-5-4-5 4-5-4-5 4-5-4-5 4-5-4Z" className="sale-paper" />
                  <path d="M8 13H32M8 25H24M8 37H32M8 49H20" className="sale-print" />
                </Wall>
              </g></g>
              <Box at={[268, 62, 74]} size={[54, 36, 26]} />
            </Part>
          </g>

          <Flow d="M452 168C480 170 540 160 548 130" active={stock} seconds={1.8} width={2} />
          <Flow d="M452 176C500 182 540 192 584 192" active={stock} seconds={1.8} width={2} />
          <Part on={stock}>
            <Screen x={490} y={34} w={132} h={92} lines="M16 26H58M16 46H70M16 66H50">
              {[26, 46, 66].map((y, i) => <path key={y} d={`M84 ${y}H${i === 1 ? (stock ? 100 : 114) : 108}`} className={i === 1 ? 'sale-level' : 'project-screen-lines'} />)}
            </Screen>
            <Screen x={586} y={146} w={52} h={92} r={11} lines="M20 9H32M12 28H40M12 62H32"><path d={`M12 45H${stock ? 26 : 40}`} className="sale-level" /></Screen>
          </Part>
        </svg>
        <p className="sale-screen" style={{ left: '84.2%', top: '3.5%' }}>Admin panel</p>
        <p className="sale-screen" style={{ left: '100%', top: '50.5%', translate: '-100% 0' }}>Mobile app</p>
      </div>
      <Labels {...props} places={[[0.2, 0.66], [0.38, 0.81], [0.53, 0.93], [0.4, 0.07]]} />
    </div>
  );
}
