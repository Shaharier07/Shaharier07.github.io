import { Bike, ChartLine, CreditCard, Package, ReceiptText, ShoppingBag, SlidersHorizontal, Store, type LucideIcon } from 'lucide-react';
import { useId, useState, type CSSProperties, type MouseEvent } from 'react';
import { marketLinks, marketParts, marketSteps, testingAreas, type AreaId, type PartId } from '../../data/marketplace';
import { useCycle } from '../../hooks/useCycle';
import { useLive } from '../../hooks/useLive';
import { Flow } from '../Flow';
import { Segmented } from '../Segmented';
import { Stage } from '../Stage';
import { Check } from './Checks';
import { Token, iso, path, type Point } from './kit';
import { PartShapes, Platform, plate } from './MarketParts';

/** The nine parts stand on a grid of three by three, so that every connection is a straight street between neighbours. */
const spots: Record<PartId, readonly [number, number]> = {
  admin: [0, 0], vendors: [0, 1], products: [0, 2], reporting: [1, 0], orders: [1, 1], customers: [1, 2], marketing: [2, 0], payment: [2, 1], delivery: [2, 2],
};
const gap = 204;
const frame = { width: 940, height: 664, x: 470, y: 108 };
const corner = (id: PartId) => iso(spots[id][0] * gap, spots[id][1] * gap);
const middle = (id: PartId, z = 0) => iso(spots[id][0] * gap + plate / 2, spots[id][1] * gap + plate / 2, z);
const street = (ids: readonly PartId[]) => path(...ids.map((id) => middle(id, -8)));
const between = (a: Point, b: Point, t: number): Point => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const drawOrder = (Object.keys(spots) as PartId[]).sort((a, b) => spots[a][0] + spots[a][1] - spots[b][0] - spots[b][1]);

/** The way of an order. The street along it is wide and warm. */
const backbone: PartId[] = ['admin', 'vendors', 'products', 'customers', 'orders', 'payment', 'delivery'];
const ground = Array.from({ length: 13 }, (_, i) => -100 + i * 59).map((k) => path(iso(k, -100), iso(k, 608)) + path(iso(-100, k), iso(608, k))).join('');
const cargo: Record<PartId, LucideIcon> = {
  admin: ChartLine, vendors: Store, products: Package, customers: ShoppingBag, orders: ReceiptText, payment: CreditCard, delivery: Bike, reporting: ChartLine, marketing: SlidersHorizontal,
};

const part = (id: PartId) => marketParts.find((p) => p.id === id)!;
const neighbours = (id: PartId) => marketLinks.filter((l) => l.includes(id)).map(([a, b]) => (a === id ? b : a));
const names = (ids: PartId[]) => ids.map((id) => part(id).name).join(', ');

/** The whole marketplace on one plan. `route` is the street with the order on it, `lit` the parts that light up. */
function Plan({ lit, route, links, checking }: { lit: PartId[]; route: PartId[]; links: [PartId, PartId][]; checking: boolean }) {
  const way = route.map((id) => middle(id, 26));
  const last = way.length - 1;
  return (
    <svg viewBox={`0 0 ${frame.width} ${frame.height}`} aria-hidden="true" className="market-plan">
      <PartShapes />
      <defs>
        <radialGradient id="market-fade"><stop offset=".3" stopColor="#fff" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></radialGradient>
        <mask id="market-mask"><ellipse cx="0" cy="256" rx="470" ry="290" fill="url(#market-fade)" /></mask>
        <radialGradient id="market-glow"><stop stopColor="var(--comet-warm)" stopOpacity=".5" /><stop offset="1" stopColor="var(--comet-warm)" stopOpacity="0" /></radialGradient>
        <radialGradient id="market-pool"><stop stopColor="var(--comet-cool)" stopOpacity=".2" /><stop offset="1" stopColor="var(--comet-cool)" stopOpacity="0" /></radialGradient>
      </defs>
      <g transform={`translate(${frame.x} ${frame.y})`}>
        <ellipse cy="256" rx="460" ry="290" fill="url(#market-pool)" />
        <path d={ground} mask="url(#market-mask)" className="market-ground" />
        <path d={marketLinks.map(street).join('')} className="market-street" />
        <path d={street(backbone)} className="market-backbone" />
        {links.map(([a, b]) => <Flow key={`${a}${b}`} d={street([a, b])} seconds={3.4} count={2} width={2} />)}
        {last > 0 && <Flow key={route.join()} d={street(route)} tone="warm" seconds={last * 1.6} count={last * 3} width={3.2} />}
        {drawOrder.map((id) => (
          <g key={id} transform={`translate(${corner(id).join(' ')})`} className="project-part" data-on={lit.includes(id)}>
            <ellipse cy={plate / 2 + 14} rx="138" ry="80" fill="url(#market-glow)" className="market-halo" />
            <Platform id={id} />
            {checking && lit.includes(id) && (
              <path d={`${path(iso(-7, -7), iso(plate + 7, -7), iso(plate + 7, plate + 7), iso(-7, plate + 7))}Z`} className="market-scan" style={{ '--i': lit.indexOf(id) } as CSSProperties} />
            )}
          </g>
        ))}
        {last > 0 && <Token points={[between(way[0], way[1], 0.34), ...way.slice(1, -1), between(way[last], way[last - 1], 0.34)]} Icon={cargo[route[last]]} seconds={last * 1.3} />}
      </g>
    </svg>
  );
}

const Mini = ({ id }: { id: PartId }) => (
  <svg viewBox="-100 -58 200 184" aria-hidden="true" className="market-mini"><Platform id={id} /></svg>
);

/** The nine parts as a small map, for the testing list on a phone. */
const MiniMap = ({ lit }: { lit: PartId[] }) => (
  <svg viewBox="-150 -6 300 176" aria-hidden="true" className="market-minimap">
    {drawOrder.map((id) => {
      const [x, y] = spots[id].map((n) => n * 58);
      return <path key={id} d={`${path(iso(x, y), iso(x + 46, y), iso(x + 46, y + 46), iso(x, y + 46))}Z`} data-on={lit.includes(id)} />;
    })}
  </svg>
);

function PartDetail({ id, step }: { id: PartId; step?: number }) {
  const covering = testingAreas.filter((a) => a.covers.includes(id));
  return (
    <div className="market-detail" data-testid="market-detail">
      {step !== undefined && <p className="text-sm font-semibold text-warm">Step {step + 1} of {marketSteps.length}: {marketSteps[step].text}</p>}
      <p className="market-detail-name">{part(id).name}</p>
      <p className="text-muted">{part(id).text}</p>
      <dl>
        <div><dt>Connected with</dt><dd>{names(neighbours(id))}</dd></div>
        <div><dt>Testing areas that cover it</dt><dd><ul>{covering.map((a) => <li key={a.id}>{a.name.replace(' Testing', '')}</li>)}</ul></dd></div>
      </dl>
    </div>
  );
}

function AreaDetail({ id }: { id: AreaId }) {
  const area = testingAreas.find((a) => a.id === id)!;
  return (
    <div className="market-detail" data-testid="market-detail">
      <Check id={id} />
      <p className="market-detail-name">{area.name}</p>
      <p className="text-muted">{area.text}</p>
      <dl><div><dt>Parts it covers</dt><dd>{area.covers.length === marketParts.length ? 'All nine parts' : names(area.covers)}</dd></div></dl>
      <MiniMap lit={area.covers} />
    </div>
  );
}

/** On a phone the details open under the chosen row, and closing the one above can push that row off the screen. */
const keepInView = (e: MouseEvent<HTMLInputElement>) => {
  const row = e.currentTarget.closest('li')!;
  requestAnimationFrame(() => {
    if (row.getBoundingClientRect().top < 90) row.scrollIntoView({ block: 'start' });
  });
};

export function Marketplace() {
  const group = useId();
  const { ref, live } = useLive<HTMLDivElement>('-25% 0px');
  const [view, setView] = useState<'market' | 'testing'>('market');
  const [picked, setPicked] = useState<PartId | null>(null);
  const [area, setArea] = useState<AreaId>('admin-panel');
  const [hovered, setHovered] = useState<string | null>(null);
  const [step, goTo] = useCycle(marketSteps.length, live && view === 'market' && !hovered, 3800);

  const testing = view === 'testing';
  const chosen = picked ?? marketSteps[step].part;
  const shown = (!testing && (hovered as PartId | null)) || chosen;
  const byStep = !picked && !hovered;
  const shownArea = (testing && (hovered as AreaId | null)) || area;
  const covers = testingAreas.find((a) => a.id === shownArea)!.covers;

  const route = testing ? [] : byStep ? marketSteps[step].route : part(shown).route;
  const lit = testing ? covers : byStep ? route : [shown, ...neighbours(shown)];
  const links = marketLinks.filter(([a, b]) =>
    testing ? covers.includes(a) && covers.includes(b) : byStep ? route.length === 1 : a === shown || b === shown);

  const pick = (id: PartId) => {
    goTo(step);
    setPicked(id);
  };
  const preview = (id: string) => ({
    onPointerEnter: (e: { pointerType: string }) => e.pointerType === 'mouse' && setHovered(id),
    onPointerLeave: () => setHovered(null),
  });

  return (
    <div ref={ref} data-stage="" className="project-scene">
      <div className="market" data-view={view}>
        <div className="market-switch">
          <Segmented legend="Show" value={view} onChange={(v) => { setView(v); setHovered(null); }} options={[{ value: 'market', label: 'Marketplace' }, { value: 'testing', label: 'Testing' }]} />
          <p className="text-sm text-muted">{testing ? 'Choose a testing area to see which parts it covers.' : 'Choose a part to see what it does and how it is tested.'}</p>
        </div>
        <div className="market-map">
          <Plan lit={lit} route={route} links={links} checking={testing} />
          <fieldset className="market-parts">
            <legend className="sr-only">Parts of the marketplace</legend>
            <ol>
              {marketParts.map((p) => {
                const [x, y] = middle(p.id);
                const turn = marketSteps.findIndex((s) => s.part === p.id) + 1;
                return (
                  <li key={p.id} data-on={lit.includes(p.id)} data-shown={!testing && shown === p.id} style={{ '--x': `${((x + frame.x) / frame.width) * 100}%`, '--y': `${((y + frame.y) / frame.height) * 100}%` } as CSSProperties}>
                    <label {...(testing ? {} : preview(p.id))}>
                      <input type="radio" name={`${group}part`} value={p.id} disabled={testing} checked={chosen === p.id} onChange={() => pick(p.id)} onClick={(e) => { pick(p.id); keepInView(e); }} />
                      <Mini id={p.id} />
                      <span className="market-name">{turn > 0 && <span aria-hidden="true">{turn}</span>}{p.name}</span>
                      <span className="market-line">{marketSteps.filter((s) => s.part === p.id).map((s) => s.text).join(' ') || p.text}</span>
                    </label>
                    {picked === p.id && !testing && <PartDetail id={p.id} />}
                  </li>
                );
              })}
            </ol>
          </fieldset>
        </div>
        <div className="market-panel">
          {testing ? (
            <>
              <fieldset className="market-areas">
                <legend className="sr-only">Testing areas</legend>
                <ul>
                  {testingAreas.map((a) => (
                    <li key={a.id} data-shown={shownArea === a.id}>
                      <label {...preview(a.id)}>
                        <input type="radio" name={`${group}area`} value={a.id} checked={area === a.id} onChange={() => setArea(a.id)} onClick={keepInView} />
                        <span>{a.name.replace(' Testing', '')}<span className="sr-only"> Testing</span></span>
                      </label>
                      {area === a.id && <AreaDetail id={a.id} />}
                    </li>
                  ))}
                </ul>
              </fieldset>
              <AreaDetail id={shownArea} />
            </>
          ) : <PartDetail id={shown} step={byStep ? step : undefined} />}
        </div>
        {!testing && (
          <ol className="market-steps" aria-label="The way of an order">
            {marketSteps.map((s, i) => (
              <li key={s.text}>
                <button type="button" aria-pressed={!picked && step === i} data-past={!picked && i < step} onClick={() => { setPicked(null); goTo(i); }}>
                  <span className="market-step-dot">{i + 1}</span>{s.text}
                </button>
              </li>
            ))}
          </ol>
        )}
      </div>
    </div>
  );
}

/** All twelve areas with their drawings and texts, for the project page. Each drawing plays twice and then rests. */
export const TestingAreas = () => (
  <ul className="grid gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
    {testingAreas.map((a) => (
      <li key={a.id}>
        <Stage className="check-twice"><Check id={a.id} /></Stage>
        <h3 className="mt-4 text-lg font-bold">{a.name}</h3>
        <p className="mt-1.5 text-muted">{a.text}</p>
      </li>
    ))}
  </ul>
);
