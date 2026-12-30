import type { ReactNode } from 'react';
import type { PartId } from '../../data/marketplace';
import { Box, Wall, iso, path } from './kit';

/** What stands on each platform of the marketplace. Every object is drawn once, at the corner of its platform, and reused with <use>. */
export const plate = 104;

const Shop = ({ at: [x, y], size: [w, d, h] }: { at: readonly [number, number]; size: readonly [number, number, number] }) => {
  const front = y + d;
  const strip = (a: number, b: number) => `${path(iso(x + a, front, h - 3), iso(x + b, front, h - 3), iso(x + b, front + 9, h - 13), iso(x + a, front + 9, h - 13))}Z`;
  return (
    <>
      <Box at={[x, y]} size={[w, d, h]} />
      <path className="project-shop-door" d={`${path(iso(x + w * 0.56, front, h - 16), iso(x + w * 0.84, front, h - 16), iso(x + w * 0.84, front), iso(x + w * 0.56, front))}Z`} />
      <path className="project-awning" d={strip(0, w)} />
      <path className="project-awning-stripes" d={[0, 2, 4].map((i) => strip((i * w) / 5, ((i + 1) * w) / 5)).join('')} />
    </>
  );
};

const Person = ({ x, y }: { x: number; y: number }) => {
  const [cx, cy] = iso(x, y);
  return (
    <g transform={`translate(${cx} ${cy})`}>
      <path className="project-face-left" d="M-13 0C-13 -21 -8 -29 0 -29S13 -21 13 0A13 6.500 0 0 1 -13 0Z" />
      <circle className="project-face-top" cy="-39" r="9.500" />
    </g>
  );
};

const objects: Record<PartId, ReactNode> = {
  admin: (
    <>
      <Box at={[8, 24]} size={[88, 12, 8]} />
      <Wall at={[8, 34, 8]} h={66}>
        <rect width="88" height="66" rx="6" className="project-screen" />
        <path d="M12 17H44M12 33H52M12 49H38" className="project-screen-lines" />
        <path d="M62 17H76M62 33H76M62 49H76" className="project-switch" />
        <path d="M76 17h.01M62 33h.01M76 49h.01" className="project-switch-knobs" />
      </Wall>
      <Box at={[34, 66]} size={[42, 22, 12]} />
    </>
  ),
  vendors: <><Shop at={[8, 6]} size={[40, 34, 46]} /><Shop at={[58, 10]} size={[38, 32, 32]} /><Shop at={[28, 58]} size={[46, 32, 34]} /></>,
  products: (
    <>
      <Box at={[12, 10]} size={[36, 36, 28]} /><Box at={[56, 12]} size={[36, 34, 28]} /><Box at={[24, 16, 28]} size={[34, 30, 24]} />
      <Box at={[14, 56]} size={[34, 34, 22]} /><Box at={[58, 56]} size={[32, 32, 34]} />
    </>
  ),
  customers: (
    <>
      <Person x={30} y={26} /><Person x={74} y={34} /><Person x={30} y={74} />
      <Wall at={[58, 78]} h={48}>
        <rect width="30" height="48" rx="6" className="project-screen" />
        <path d="M8 14H22M8 23H17" className="project-screen-lines" />
        <rect x="7" y="32" width="16" height="8" rx="4" className="project-screen-key" />
      </Wall>
    </>
  ),
  orders: (
    <>
      <Box at={[20, 20]} size={[64, 64, 48]} tone="warm" />
      <path className="project-tape" d={`${path(iso(44, 20, 48), iso(60, 20, 48), iso(60, 84, 48), iso(44, 84, 48))}Z${path(iso(44, 84, 48), iso(60, 84, 48), iso(60, 84, 30), iso(44, 84, 30))}Z`} />
    </>
  ),
  payment: (
    <>
      <Wall at={[8, 44, 10]} h={52}>
        <rect width="82" height="52" rx="7" className="project-screen" />
        <path d="M0 13H82V23H0Z" className="project-screen-dot" />
        <rect x="10" y="32" width="16" height="11" rx="3" className="project-screen-key" />
        <path d="M52 38H70" className="project-screen-lines" />
      </Wall>
      {[0, 7, 14].map((z) => {
        const [x, y] = iso(70, 78, z);
        return <path key={z} className="project-coin" d={`M${x - 17} ${y}a17 8.500 0 0 1 34 0v5a17 8.500 0 0 1 -34 0a17 8.500 0 0 0 34 0`} />;
      })}
    </>
  ),
  delivery: (
    <>
      <Box at={[6, 28, 7]} size={[58, 46, 44]} />
      <Box at={[64, 30, 7]} size={[28, 42, 28]} />
      <path className="project-glass-pane" d={`${path(iso(92, 36, 32), iso(92, 66, 32), iso(92, 66, 19), iso(92, 36, 19))}Z`} />
      <path className="project-awning-stripes" d={`${path(iso(6, 74, 34), iso(64, 74, 34), iso(64, 74, 26), iso(6, 74, 26))}Z`} />
      {[20, 74].map((x) => {
        const [cx, cy] = iso(x, 74, 7);
        return <ellipse key={x} cx={cx} cy={cy} rx="6.500" ry="8" className="project-wheel" />;
      })}
    </>
  ),
  reporting: (
    <>
      <Wall at={[8, 24, 6]} h={62}>
        <rect width="88" height="62" rx="6" className="project-screen" />
        <path d="M12 42C26 42 26 22 42 24S58 38 76 18" className="project-screen-lines" />
      </Wall>
      <Box at={[16, 62]} size={[18, 18, 26]} /><Box at={[44, 62]} size={[18, 18, 16]} /><Box at={[72, 62]} size={[18, 18, 32]} />
    </>
  ),
  marketing: (
    <>
      <Box at={[18, 40]} size={[8, 8, 30]} /><Box at={[78, 40]} size={[8, 8, 30]} />
      <Wall at={[4, 48, 28]} h={54}>
        <rect width="96" height="54" rx="6" className="project-screen" />
        <path d="M18 38 40 14" className="project-promo" /><circle cx="19" cy="18" r="5" className="project-promo" /><circle cx="39" cy="35" r="5" className="project-promo" />
        <path d="M56 20H82M56 34H72" className="project-screen-lines" />
      </Wall>
    </>
  ),
};

export const PartShapes = () => <defs><g id="market-plate"><Box at={[0, 0, -14]} size={[plate, plate, 14]} /></g>{Object.entries(objects).map(([id, shape]) => <g key={id} id={`market-${id}`}>{shape}</g>)}</defs>;

/** One platform with its object, placed by its corner. */
export const Platform = ({ id }: { id: PartId }) => <><use href="#market-plate" /><use href={`#market-${id}`} /></>;
