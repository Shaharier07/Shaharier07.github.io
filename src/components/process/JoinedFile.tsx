import type { CSSProperties } from 'react';
import type { stepCode } from '../../data/automation';
import { Flow } from '../Flow';
import { at } from './draw';

/** Sizes of the code box, in px. They are fixed, so that a line of code and its part of the file can be joined without measuring. */
export const LINE = 22;
export const PADDING = 16;
export const BOX = 15 * LINE + 2 * PADDING;

type Joined = (typeof stepCode)[number];

/** The first line of the code with the given words. */
const lineOf = (code: string, word: string) => code.split('\n').findIndex((line) => line.includes(word));

/** A screen on which one element is found and pointed at. */
const Screenshot = () => (
  <svg viewBox="0 0 240 150" aria-hidden="true" className="flow-scene block h-full w-full">
    <rect x="1" y="1" width="238" height="148" rx="9" className="d-sheet" />
    <path d="M1 25H239" className="d-sheet" /><circle cx="14" cy="13" r="3.5" className="d-idle" /><rect x="26" y="10" width="60" height="6" rx="3" className="d-bar" />
    <rect x="16" y="40" width="104" height="6" rx="3" className="d-bar" /><rect x="16" y="54" width="76" height="6" rx="3" className="d-bar" />
    <rect x="16" y="72" width="88" height="20" rx="6" className="d-idle" /><rect x="16" y="104" width="88" height="26" rx="13" className="d-solid tone-cool" /><rect x="38" y="114" width="44" height="6" rx="3" fill="var(--paper)" />
    <g className="tone-warm">
      <rect x="8" y="96" width="104" height="42" rx="9" pathLength={1} className="s-draw d-line d-mark" style={at(0.9)} />
      <path d="M196 70C190 102 158 118 120 118m12-9l-12 9 13 8" pathLength={1} className="s-draw d-line d-mark" style={at(1.6)} />
      <circle cx="197" cy="56" r="13" className="s-pop d-solid" style={at(2.1)} /><path d="M197 49v8m0 5v.5" className="s-pop d-line" stroke="var(--paper)" strokeWidth="3" style={at(2.1, { color: 'var(--paper)' })} />
    </g>
  </svg>
);

/** The file beside the code: each of its parts is joined to the words of the excerpt that it comes from, or that it turns into. */
export function JoinedFile({ joined, code }: { joined: Joined; code: string }) {
  const { into, file, parts } = joined;
  const HEAD = 44;
  // A part with a picture takes the room that the others leave.
  const picture = (name: string) => /screenshot|element/i.test(name);
  const small = parts.some((p) => picture(p.name)) ? 48 : (BOX - HEAD) / parts.length;
  const heights = parts.map((p) => (picture(p.name) ? BOX - HEAD - small * (parts.length - 1) : small));
  const middles = heights.map((h, i) => HEAD + heights.slice(0, i).reduce((sum, x) => sum + x, 0) + h / 2);
  const before = into === 'code';
  return (
    <div className={`joined ${before ? 'joined-before' : ''}`}>
      <svg aria-hidden="true" width="72" height={BOX} className="joined-lines">
        {parts.map((p, i) => {
          const [a, b] = [PADDING + (lineOf(code, p.word) + 0.5) * LINE, middles[i]];
          return <Flow key={p.name} d={before ? `M0 ${b}C36 ${b} 36 ${a} 72 ${a}` : `M0 ${a}C36 ${a} 36 ${b} 72 ${b}`} tone={before ? 'cool' : 'warm'} count={1} seconds={2.6} />;
        })}
      </svg>
      <svg aria-hidden="true" viewBox="0 0 24 32" className="joined-down"><Flow d="M12 0V32" tone={before ? 'cool' : 'warm'} count={1} seconds={1.8} /></svg>
      <div className="joined-file">
        <p style={{ height: HEAD }} className="flex items-center border-b border-line px-4 font-bold">{file}</p>
        <ul>
          {parts.map((p, i) => (
            <li key={p.name} style={{ '--h': `${heights[i]}px` } as CSSProperties} className="flex min-h-12 flex-col justify-center border-b border-line px-4 last:border-b-0 max-lg:py-3 lg:h-(--h)">
              {picture(p.name) && <span className="mb-3 block w-full max-w-72 max-lg:self-center lg:mb-2 lg:min-h-0 lg:max-w-none lg:flex-1 lg:pt-3"><Screenshot /></span>}
              <span className={`flex flex-wrap items-baseline justify-between gap-x-3 leading-tight ${picture(p.name) ? 'lg:pb-3' : ''}`}><span className="font-medium">{p.name}</span> <code className="joined-word">{p.word}</code></span>
              {small > 80 && <span aria-hidden="true" className="mt-3 grid gap-2 text-muted"><span className="file-line" style={{ width: `${88 - i * 14}%` }} /><span className="file-line" style={{ width: `${56 + i * 10}%` }} /></span>}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
