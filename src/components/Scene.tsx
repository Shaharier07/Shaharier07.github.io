import { useId, type ReactNode } from 'react';
import type { Project } from '../data/projects';

/** Shared glass look for the small product drawings. */
function Frame({ children }: { children: (fill: string, edge: string, warm: string) => ReactNode }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  return (
    <svg viewBox="0 0 360 190" aria-hidden="true" className="block w-full">
      <defs>
        <linearGradient id={`${id}f`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="var(--ink)" stopOpacity=".24" />
          <stop offset="1" stopColor="var(--ink)" stopOpacity=".04" />
        </linearGradient>
        <linearGradient id={`${id}e`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="var(--ink)" stopOpacity=".9" />
          <stop offset=".45" stopColor="var(--ink)" stopOpacity=".16" />
          <stop offset="1" stopColor="var(--accent)" stopOpacity=".65" />
        </linearGradient>
        <linearGradient id={`${id}w`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffd9ba" />
          <stop offset="1" stopColor="#c8662c" />
        </linearGradient>
        <radialGradient id={`${id}g`}>
          <stop offset="0" stopColor="var(--accent)" stopOpacity=".3" />
          <stop offset="1" stopColor="var(--accent)" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="180" cy="170" rx="170" ry="60" fill={`url(#${id}g)`} />
      {children(`url(#${id}f)`, `url(#${id}e)`, `url(#${id}w)`)}
    </svg>
  );
}

/** Three stores of one marketplace, with an order on its way between them. */
const Marketplace = () => (
  <Frame>
    {(fill, edge, warm) => (
      <g strokeWidth="1.3" strokeLinejoin="round">
        {[[34, 74, 82], [139, 52, 92], [244, 74, 82]].map(([x, y, w]) => {
          const flap = w / 4;
          return (
            <g key={x} stroke={edge} fill={fill}>
              <path d={`M${x + 6} ${y + 22}V158H${x + w - 6}V${y + 22}`} />
              <path d={`M${x + 8} ${y}H${x + w - 8}L${x + w} ${y + 22}${`a${flap / 2} 9 0 0 1 -${flap} 0`.repeat(4)}Z`} />
              <rect x={x + w / 2 - 11} y="122" width="22" height="36" rx="3" />
              <rect x={x + 14} y={y + 42} width={w - 28} height="16" rx="4" />
            </g>
          );
        })}
        <path d="M75 62C96 10 150 8 184 40" fill="none" stroke={warm} strokeWidth="1.8" strokeDasharray="2 6" strokeLinecap="round" />
        <circle cx="75" cy="62" r="5" fill={warm} />
        <circle cx="185" cy="41" r="5" fill={warm} />
        <path d="M14 158H346" stroke={edge} />
      </g>
    )}
  </Frame>
);

/** A finished product with one module swapped for the client. */
const Customization = () => (
  <Frame>
    {(fill, edge, warm) => (
      <g strokeWidth="1.3">
        <rect x="62" y="24" width="236" height="142" rx="16" fill={fill} stroke={edge} />
        {[0, 1, 2].flatMap((col) =>
          [0, 1].map((row) => {
            const [x, y] = [78 + col * 70, 40 + row * 58];
            return col === 1 && row === 1 ? (
              <rect key="slot" x={x} y={y} width="62" height="50" rx="9" fill="none" stroke="var(--warm)" strokeDasharray="4 4" />
            ) : (
              <g key={`${col}${row}`}>
                <rect x={x} y={y} width="62" height="50" rx="9" fill={fill} stroke={edge} />
                <path d={`M${x + 11} ${y + 18}h26M${x + 11} ${y + 30}h38`} stroke="var(--ink)" strokeOpacity=".5" strokeWidth="2.4" strokeLinecap="round" />
              </g>
            );
          }),
        )}
        <g transform="rotate(-8 190 122)">
          <rect x="160" y="82" width="66" height="54" rx="10" fill={warm} stroke="#ffe6d2" />
          <path d="m178 109 10 10 19-21" fill="none" stroke="#2a1003" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      </g>
    )}
  </Frame>
);

/** A point of sale terminal printing a receipt. */
const PointOfSale = () => (
  <Frame>
    {(fill, edge, warm) => (
      <g strokeWidth="1.3" strokeLinejoin="round">
        <path d="M218 20h66v112l-8.250-7-8.250 7-8.250-7-8.250 7-8.250-7-8.250 7-8.250-7-8.250 7Z" fill={fill} stroke={edge} />
        <path d="M230 40h42M230 54h30M230 68h42M230 82h24" stroke="var(--ink)" strokeOpacity=".55" strokeWidth="2.4" strokeLinecap="round" />
        <path d="M230 102h42" stroke={warm} strokeWidth="4" strokeLinecap="round" />
        <rect x="74" y="34" width="132" height="92" rx="12" fill={fill} stroke={edge} />
        <rect x="86" y="46" width="66" height="68" rx="7" fill={fill} stroke={edge} />
        <path d="M96 62h44M96 76h30M96 90h38" stroke="var(--ink)" strokeOpacity=".5" strokeWidth="2.4" strokeLinecap="round" />
        {[0, 1, 2].flatMap((r) => [0, 1].map((c) => <rect key={`${r}${c}`} x={162 + c * 18} y={48 + r * 23} width="13" height="17" rx="4" fill={r === 2 && c === 1 ? warm : fill} stroke={edge} />))}
        <path d="M124 126h32l8 28h-48Z" fill={fill} stroke={edge} />
        <rect x="92" y="154" width="98" height="10" rx="5" fill={fill} stroke={edge} />
      </g>
    )}
  </Frame>
);

const scenes = { marketplace: Marketplace, customization: Customization, pos: PointOfSale };
export const Scene = ({ kind }: { kind: NonNullable<Project['scene']> }) => {
  const Drawing = scenes[kind];
  return <Drawing />;
};
