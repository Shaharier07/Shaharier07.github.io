import { useState, type CSSProperties, type KeyboardEvent } from 'react';
import { arrival, bridges, constellations, related, type Work } from './sky';

type Props = {
  index: number;
  /** This constellation is chosen, or linked to the chosen one. */
  state?: 'chosen' | 'linked';
  chosen: number | null;
  lit: Work[];
  /** The skill that is chosen, and the one under the pointer or in focus. */
  skill: string | null;
  over: string | null;
  onGroup: () => void;
  onSkill: (skill: string) => void;
  onHover: (skill: string | null) => void;
  onFocus: (skill: string | null) => void;
};

const row = 44;

/** The simple drawing for phones and touch screens: the same stars below each other, joined in the order of the list. */
function Chain({ index, lit }: { index: number; lit: Work[] }) {
  const { stars } = constellations[index];
  const point = (star: number) => `${chainX(stars, star)} ${row * (star + 0.5)}`;
  return (
    <svg aria-hidden="true" className="sky-chain" width={60} height={stars.length * row}>
      <path d={`M${stars.map((_, i) => point(i)).join('L')}`} className="sky-lines" />
      {lit.map((w) => {
        const used = [...w.path, ...w.twins.map(([, p]) => p)].filter((p) => p.group === index).map((p) => p.star);
        // Skips the stars between two used ones in a bend, so that it never crosses a name.
        const d = used.slice(1).map((to, i) => (Math.abs(to - used[i]) === 1 ? `L${point(to)}` : `C2 ${row * (used[i] + 0.9)} 2 ${row * (to + 0.1)} ${point(to)}`)).join('');
        return d && <path key={w.id} d={`M${point(used[0])}${d}`} pathLength={1} className="sky-path tone-warm" />;
      })}
    </svg>
  );
}
function chainX(stars: (typeof constellations)[number]['stars'], star: number) {
  const all = stars.map(([x]) => x);
  const [low, high] = [Math.min(...all), Math.max(...all)];
  return Math.round(14 + (34 * (stars[star][0] - low)) / (high - low || 1));
}

export function Constellation({ index, state, chosen, lit, skill, over, onGroup, onSkill, onHover, onFocus }: Props) {
  const { name, skills, stars, title, shape } = constellations[index];
  // One stop for the Tab key in each constellation. The arrow keys go from star to star.
  const [stop, setStop] = useState(0);
  const links = related(index);
  const [w, h] = shape?.size ?? [1, 1];
  const share = (part: number, whole: number) => `${((part / whole) * 100).toFixed(2)}%`;

  const onKeyDown = (e: KeyboardEvent<HTMLUListElement>) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    const next = step ? (stop + step + skills.length) % skills.length : e.key === 'Home' ? 0 : e.key === 'End' ? skills.length - 1 : null;
    if (next === null) return;
    e.preventDefault();
    e.currentTarget.querySelectorAll('button')[next].focus();
  };

  return (
    <div
      className="constellation"
      data-state={state}
      style={shape && ({
        '--w': w, '--h': h, '--wide-x': shape.wide[0], '--wide-y': shape.wide[1], '--tall-x': shape.tall[0], '--tall-y': shape.tall[1],
      } as CSSProperties)}
    >
      <h3
        className="constellation-title"
        data-align={title[2]}
        style={shape && ({ '--x': share(title[0], w), '--y': share(title[1], h), '--tall-tx': shape.tallTitle && share(shape.tallTitle[0], w), '--tall-ty': shape.tallTitle && share(shape.tallTitle[1], h) } as CSSProperties)}
      >
        <button type="button" aria-pressed={state === 'chosen'} onClick={onGroup}>{name}</button>
      </h3>
      {links.length > 0 && <p className="constellation-links">Linked to: {links.map((g) => constellations[g].name).join(', ')}</p>}
      <div role="toolbar" aria-label={`Skills in ${name}`}>
        <ul onKeyDown={onKeyDown}>
          <Chain index={index} lit={lit} />
          {skills.map((s, i) => {
            const [x, y, side, wrap] = stars[i];
            const work = lit.find((w) => w.skills.includes(s));
            const joins = state === 'linked' && bridges.some(({ from, to }) => [[from, to], [to, from]].some(([a, b]) => a.group === chosen && b.group === index && b.star === i));
            return (
              <li
                key={s}
                className="star"
                data-side={side}
                data-marked={!!work || undefined}
                data-joins={joins || undefined}
                data-on={s === over || s === skill || undefined}
                style={{ '--x': share(x, w), '--y': share(y, h), '--in': `${chainX(stars, i)}px`, '--wrap': wrap && `${wrap}em`, '--turn': work && arrival(work, s) } as CSSProperties}
              >
                <button
                  type="button"
                  tabIndex={i === stop ? 0 : -1}
                  aria-pressed={s === skill}
                  onClick={() => onSkill(s)}
                  onFocus={() => {
                    setStop(i);
                    onFocus(s);
                  }}
                  onBlur={() => onFocus(null)}
                  onPointerEnter={(e) => e.pointerType === 'mouse' && onHover(s)}
                  onPointerLeave={(e) => e.pointerType === 'mouse' && onHover(null)}
                >
                  <span>{s}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
