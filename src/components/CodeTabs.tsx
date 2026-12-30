import { useEffect, useRef, type KeyboardEvent } from 'react';
import { codeSamples, stepCode } from '../data/automation';
import { ExternalLink } from './ExternalLink';
import { Highlight } from './Highlight';
import { BOX, JoinedFile, LINE, PADDING } from './process/JoinedFile';

/** Quietens comment lines so the code stands out, and lights the line that is joined to another file. */
const Line = ({ text, at, word }: { text: string; at: number; word?: string }) => {
  const isComment = /^\s*(\/\*\*|\/\/|#\s)/.test(text);
  return (
    <span className={isComment ? 'text-muted' : undefined}>
      {word && <i aria-hidden="true" className="code-band" style={{ top: at * LINE, height: LINE }} />}
      <Highlight text={`${text}\n`} words={word ? [word] : []} className="code-word" />
    </span>
  );
};

/** Marks the sides where a sideways scroller hides more, so that those sides can fade out. */
const markHiddenSides = (el: HTMLElement | null) => {
  if (!el) return;
  const mark = () => {
    el.toggleAttribute('data-more-left', el.scrollLeft > 2);
    el.toggleAttribute('data-more-right', el.scrollLeft < el.scrollWidth - el.clientWidth - 2);
  };
  const resize = new ResizeObserver(mark);
  for (const box of [el, ...el.children]) resize.observe(box);
  el.addEventListener('scroll', mark, { passive: true });
  return () => {
    resize.disconnect();
    el.removeEventListener('scroll', mark);
  };
};
const scroller =
  'overflow-x-auto overscroll-x-contain data-more-left:mask-l-from-[calc(100%-2.5rem)] data-more-right:mask-r-from-[calc(100%-2.5rem)]';

type Props = {
  /** Which of the five steps is chosen. It decides which excerpt is open and what is joined to it. */
  stage: number;
  onStage: (stage: number) => void;
};

/** The step that an excerpt itself belongs to, for a visitor who comes by the tabs. */
const homeOf = (id: string) => stepCode.findIndex((s) => s.sample === id && s.into === 'file');

export function CodeTabs({ stage, onStage }: Props) {
  const joined = stepCode[stage];
  const index = codeSamples.findIndex((s) => s.id === joined.sample);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const sample = codeSamples[index];

  const open = (next: number) => onStage(homeOf(codeSamples[next].id));
  // On a narrow screen the tabs scroll. The chosen one moves to the middle, so its neighbours can be reached.
  const shown = useRef(index);
  useEffect(() => {
    if (shown.current === index) return;
    shown.current = index;
    const tab = tabs.current[index]!;
    const list = tab.parentElement!;
    list.scrollLeft = tab.offsetLeft - (list.clientWidth - tab.offsetWidth) / 2;
  }, [index]);
  const onKeyDown = (e: KeyboardEvent) => {
    const move = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!move) return;
    e.preventDefault();
    const next = (index + move + codeSamples.length) % codeSamples.length;
    tabs.current[next]?.focus({ preventScroll: true });
    open(next);
  };

  return (
    <div className="glass glass-still min-w-0 rounded-3xl">
      <div className="border-b border-line px-2">
        <div ref={markHiddenSides} role="tablist" aria-label="Code from the framework" onKeyDown={onKeyDown} className={`relative -mb-px flex motion-safe:scroll-smooth [scrollbar-width:none] ${scroller}`}>
          {codeSamples.map((s, i) => (
            <button
              key={s.id}
              ref={(el) => void (tabs.current[i] = el)}
              type="button"
              role="tab"
              id={`tab-${s.id}`}
              aria-selected={i === index}
              aria-controls="code-panel"
              tabIndex={i === index ? 0 : -1}
              onClick={() => open(i)}
              className="relative min-h-12 shrink-0 px-3 font-medium text-muted after:absolute after:inset-x-3 after:bottom-0 after:h-[3px] hover:text-ink focus-visible:outline-offset-[-4px] active:text-ink aria-selected:text-ink aria-selected:after:bg-accent sm:px-4"
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>
      <div role="tabpanel" id="code-panel" aria-labelledby={`tab-${sample.id}`} className="p-5 sm:p-6">
        <p className="max-w-[60ch]">{sample.note}</p>
        <div className="code-joined mt-5" data-into={joined.into}>
          <div className="min-w-0 rounded-xl bg-well has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-accent">
            <pre key={sample.id} ref={markHiddenSides} tabIndex={0} aria-label={`Excerpt from ${sample.file}`} style={{ minHeight: BOX, lineHeight: `${LINE}px`, paddingBlock: PADDING }} className={`text-[0.84375rem] outline-none ${scroller}`}>
              <code className="relative isolate block w-max min-w-full px-4">{sample.code.split('\n').map((line, i, all) => <Line key={i} at={i} text={line} word={joined.parts.find((p) => i === all.findIndex((l) => l.includes(p.word)))?.word} />)}</code>
            </pre>
          </div>
          <JoinedFile key={stage} joined={joined} code={sample.code} />
        </div>
        <p className="mt-4 text-[0.9375rem]"><ExternalLink href={sample.href}>{`Open ${sample.file.split('/').pop()} on GitHub`}</ExternalLink></p>
      </div>
    </div>
  );
}
