import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import { AgentCard } from './AgentCard';
import { AgentField, networkNames, type NetworkControl, type Pick } from './AgentField';

/** The agent network with a card for the agent under the mouse, the last one tapped, or the one chosen with the arrow keys. */
export function AgentNetwork({ steps }: { steps?: string[][] }) {
  const box = useRef<HTMLDivElement>(null);
  const control = useRef<NetworkControl>(null);
  const [pick, setPick] = useState<Pick | null>(null);
  const id = useId();
  const open = pick !== null;

  useEffect(() => {
    if (!open) return;
    const close = () => control.current?.choose(null);
    const onKey = (e: globalThis.KeyboardEvent) => e.key === 'Escape' && close();
    // A tap anywhere else puts the card away.
    const onDown = (e: PointerEvent) => {
      const at = e.target as Element;
      if (!box.current?.contains(at) && !at.closest?.('.agent-card')) close();
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onDown);
    window.addEventListener('resize', close);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onDown);
      window.removeEventListener('resize', close);
    };
  }, [open]);

  const onKeyDown = (e: KeyboardEvent) => {
    const now = pick ? networkNames.indexOf(pick.name) : -1;
    const last = networkNames.length - 1;
    const next = { ArrowRight: now + 1, ArrowDown: now + 1, ArrowLeft: now - 1, ArrowUp: now - 1, Home: 0, End: last }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    control.current?.choose(networkNames[next > last ? 0 : next < 0 ? last : next]);
  };

  return (
    <div ref={box} className="absolute inset-0">
      <AgentField steps={steps} onPick={setPick} control={control} />
      {/* One stop for the Tab key. The arrow keys then go from agent to agent. */}
      <ul
        role="listbox"
        tabIndex={0}
        aria-label="Agents in the network"
        aria-activedescendant={pick ? `${id}${networkNames.indexOf(pick.name)}` : undefined}
        onKeyDown={onKeyDown}
        onFocus={(e) => e.currentTarget.matches(':focus-visible') && !pick && control.current?.choose('Coordinator')}
        onBlur={() => control.current?.choose(null)}
        className="pointer-events-none absolute inset-2 rounded-2xl"
      >
        {networkNames.map((name, i) => (
          <li key={name} id={`${id}${i}`} role="option" aria-selected={pick?.name === name} aria-describedby={pick?.name === name ? `${id}card` : undefined} className="sr-only">{name}</li>
        ))}
      </ul>
      <p aria-hidden="true" className="pointer-events-none absolute inset-x-4 bottom-3 text-center text-sm text-muted">
        <span className="pointer-coarse:hidden">Point at an agent to see its work</span>
        <span className="hidden pointer-coarse:inline">Tap an agent to see its work</span>
      </p>
      <AgentCard id={`${id}card`} pick={pick} steps={steps} host={box} onClose={() => control.current?.choose(null)} />
    </div>
  );
}
