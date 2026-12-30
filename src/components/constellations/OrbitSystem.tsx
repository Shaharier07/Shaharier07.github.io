import { useState, type CSSProperties, type KeyboardEvent, type MouseEvent } from 'react';
import { useLive } from '../../hooks/useLive';
import { GitHubIcon } from '../icons';
import { isTesting, type Orbit } from './orbits';

type Props = {
  orbits: Orbit[];
  /** The repository whose details are open, and its language. */
  current: string | null;
  language: string | null;
  /** The visitor chose one: the system rests. */
  pinned: boolean;
  onShow: (name: string) => void;
  onChoose: (name: string) => void;
};

/**
 * The places for a finger are larger than the bodies, so they can overlap: the body nearest to the finger counts.
 * The click is read from the element around them all, because the browser sends it there when a tap starts on one body and ends on another.
 */
function nearest(e: MouseEvent<HTMLDivElement>) {
  // Enter and the space bar.
  if (e.detail === 0) return (e.target as Element).closest('button')!;
  const distance = (el: Element) => {
    const box = el.getBoundingClientRect();
    return Math.hypot(e.clientX - box.x - box.width / 2, e.clientY - box.y - box.height / 2);
  };
  return [...e.currentTarget.querySelectorAll('button')].reduce((a, b) => (distance(b) < distance(a) ? b : a));
}

/**
 * The repositories as bodies that turn around the account, one orbit for each language. The browser does the perspective:
 * what is near is larger and passes in front, what is far is smaller, dimmer and passes behind.
 */
export function OrbitSystem({ orbits, current, language, pinned, onShow, onChoose }: Props) {
  const { ref } = useLive<HTMLDivElement>();
  const [touched, setTouched] = useState(false);
  const names = orbits.flatMap((o) => o.bodies.map((b) => b.repo.name));
  // One stop for the Tab key. The arrow keys go from body to body.
  const stop = current && names.includes(current) ? current : names[0];

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    const next = step ? (names.indexOf(stop) + step + names.length) % names.length : e.key === 'Home' ? 0 : e.key === 'End' ? names.length - 1 : null;
    if (next === null) return;
    e.preventDefault();
    e.currentTarget.querySelectorAll('button')[next].focus();
  };

  return (
    <div
      ref={ref}
      data-stage=""
      className="orbits"
      data-still={touched || pinned || undefined}
      data-busy={language !== null || undefined}
      style={{ '--ball': names.length > 24 ? '1.05rem' : names.length > 10 ? '1.35rem' : '1.7rem' } as CSSProperties}
      onPointerEnter={() => setTouched(true)}
      onPointerLeave={() => setTouched(false)}
      onFocus={() => setTouched(true)}
      onBlur={() => setTouched(false)}
    >
      <div className="orbits-stage">
        <svg viewBox="-50 -50 100 100" aria-hidden="true" className="orbits-rings">
          {orbits.map((o) => <circle key={o.language} r={o.radius} style={{ '--r': o.radius } as CSSProperties} data-on={o.language === language || undefined} />)}
        </svg>
        <div role="toolbar" aria-label="Repositories on their orbits, by language" data-tap="nearest" className="orbits-space" onKeyDown={onKeyDown} onClick={(e) => onChoose(nearest(e).dataset.name!)}>
          <span className="orbits-core" aria-hidden="true"><GitHubIcon /></span>
          {orbits.map((o) => (
            <div key={o.language} className="orbit" style={{ '--r': o.radius, '--s': `${o.seconds}s` } as CSSProperties}>
              {o.bodies.map(({ repo, angle }) => (
                <div
                  key={repo.name}
                  className="orbit-arm"
                  style={{ '--a': `${angle}deg`, '--phase': (((angle + 270) % 360) / 360).toFixed(4), '--near': (0.5 + 0.5 * Math.sin((angle * Math.PI) / 180)).toFixed(2) } as CSSProperties}
                >
                  <button
                    type="button"
                    className="body"
                    aria-label={`${repo.name}, ${o.language}`}
                    aria-pressed={pinned && repo.name === current}
                    tabIndex={repo.name === stop ? 0 : -1}
                    data-testing={isTesting(repo) || undefined}
                    data-on={repo.name === current || undefined}
                    data-kin={o.language === language || undefined}
                    data-name={repo.name}
                    onFocus={() => onShow(repo.name)}
                    onPointerEnter={(e) => e.pointerType === 'mouse' && onShow(repo.name)}
                  >
                    <span className="body-ball" />
                  </button>
                </div>
              ))}
            </div>
          ))}
          {orbits.map((o, k) => (
            <span key={o.language} className="orbit-label" aria-hidden="true" data-on={o.language === language || undefined} style={{ '--r': o.radius, '--a': k % 2 ? '118deg' : '62deg' } as CSSProperties}>{o.language}</span>
          ))}
        </div>
      </div>
    </div>
  );
}
