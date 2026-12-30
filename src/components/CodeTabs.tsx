import { useRef, useState, type KeyboardEvent } from 'react';
import { codeSamples } from '../data/automation';
import { ExternalLink } from './ExternalLink';

/** Quietens comment lines so the code stands out. */
const Line = ({ text }: { text: string }) => {
  const isComment = /^\s*(\/\*\*|\/\/|#\s)/.test(text);
  return <span className={isComment ? 'text-muted' : undefined}>{`${text}\n`}</span>;
};

export function CodeTabs() {
  const [index, setIndex] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const sample = codeSamples[index];

  const onKeyDown = (e: KeyboardEvent) => {
    const move = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!move) return;
    e.preventDefault();
    const next = (index + move + codeSamples.length) % codeSamples.length;
    setIndex(next);
    tabs.current[next]?.focus();
  };

  return (
    <div className="min-w-0 self-start glass rounded-2xl">
      <div role="tablist" aria-label="Code from the framework" onKeyDown={onKeyDown} className="flex flex-wrap border-b border-line px-2">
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
            onClick={() => setIndex(i)}
            className="relative min-h-12 px-3 font-medium text-muted after:absolute after:inset-x-3 after:-bottom-px after:h-[3px] hover:text-ink aria-selected:text-ink aria-selected:after:bg-accent sm:px-4"
          >
            {s.label}
          </button>
        ))}
      </div>
      <div role="tabpanel" id="code-panel" aria-labelledby={`tab-${sample.id}`} className="p-5 sm:p-6">
        <p className="max-w-[60ch]">{sample.note}</p>
        <pre tabIndex={0} aria-label={`Excerpt from ${sample.file}`} className="mt-5 min-h-88 overflow-x-auto rounded-xl bg-well p-4 text-[0.84375rem] leading-relaxed">
          <code>{sample.code.split('\n').map((line, i) => <Line key={i} text={line} />)}</code>
        </pre>
        <p className="mt-4 text-[0.9375rem]"><ExternalLink href={sample.href}>{`Open ${sample.file.split('/').pop()} on GitHub`}</ExternalLink></p>
      </div>
    </div>
  );
}
