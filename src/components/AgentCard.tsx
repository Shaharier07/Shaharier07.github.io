import { BadgeCheck, Bug, Check, ClipboardList, Compass, Crosshair, FileCheck2, Network, RefreshCcw, Rocket, ServerCog, ShieldCheck, X, type LucideIcon } from 'lucide-react';
import { useLayoutEffect, useRef, useState, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import { agentDetails } from '../data/agents';
import { agentPhases } from '../data/ai';
import type { Pick } from './AgentField';

/** One icon for each phase, in the order of `agentPhases`. */
const icons: LucideIcon[] = [Compass, ClipboardList, ServerCog, Crosshair, ShieldCheck, FileCheck2, Bug, RefreshCcw, Rocket];

type Props = { id: string; pick: Pick | null; steps?: string[][]; host: RefObject<HTMLElement | null>; onClose: () => void };

/** Room to keep free at the edges of the screen. The header stays visible above the card. */
const edge = 12;
const headerEnd = 88;

/** What one agent does. It floats beside the agent, or rises from the lower edge on small screens. */
export function AgentCard({ id, pick, steps, host, onClose }: Props) {
  const card = useRef<HTMLDivElement>(null);
  // The last agent stays in the card while it fades out.
  const [shown, setShown] = useState<Pick | null>(null);
  if (pick && pick !== shown) setShown(pick);

  useLayoutEffect(() => {
    const el = card.current;
    if (!pick || !el || !host.current) return;
    const sheet = innerWidth < 768 || innerHeight < 560;
    el.dataset.sheet = String(sheet);
    if (sheet) {
      el.style.left = el.style.top = '';
      // Keeps the tapped agent in view above the card.
      const y = host.current.getBoundingClientRect().top + pick.y;
      const hidden = y + 48 - (innerHeight - el.offsetHeight - edge);
      if (hidden > 0) window.scrollBy({ top: Math.min(hidden, y - headerEnd - 24) });
      return;
    }
    const place = () => {
      const box = host.current!.getBoundingClientRect();
      const [x, y] = [box.left + pick.x, box.top + pick.y];
      const [w, h] = [el.offsetWidth, el.offsetHeight];
      const gap = pick.r + 24;
      const fit = (value: number, low: number, high: number) => Math.max(low, Math.min(value, high));
      // Of the places around the agent, the one that covers the least of the network, above all of the connected agents.
      const cost = ([left, top]: [number, number]) => {
        const covers = (cx: number, cy: number, room: number) => cx > left - room && cx < left + w + room && cy > top - room && cy < top + h + room;
        const away = Math.hypot(left + w / 2 - x, top + h / 2 - y) / 400;
        return pick.others.reduce((sum, o) => sum + (covers(box.left + o.x, box.top + o.y, 8) ? o.weight : 0), covers(x, y, pick.r + 6) ? 1000 : away);
      };
      const across = [...pick.others.map((o) => o.x), pick.x];
      const [west, east] = [box.left + Math.min(...across) - 20, box.left + Math.max(...across) + 20];
      const [left, top] = ([[x + gap, y - h / 2], [x - gap - w, y - h / 2], [x - w / 2, y + gap], [x - w / 2, y - gap - h], [x + gap, y - h * 0.15], [x - gap - w, y - h * 0.15], [x + gap, y - h * 0.85], [x - gap - w, y - h * 0.85], [east, y - h / 2], [west - w, y - h / 2]] as [number, number][])
        .map(([l, t]): [number, number] => [fit(l, edge, document.documentElement.clientWidth - w - edge), fit(t, headerEnd, innerHeight - h - edge)])
        .reduce((best, spot) => (cost(spot) < cost(best) ? spot : best));
      // Placed on the page, not on the screen, so that it scrolls along with its agent.
      el.style.left = `${left + scrollX}px`;
      el.style.top = `${top + scrollY}px`;
    };
    place();
    // The Tab key opens the card before the browser has scrolled the network into view.
    let calm = 0;
    const onScroll = () => {
      clearTimeout(calm);
      calm = window.setTimeout(() => {
        const at = el.getBoundingClientRect();
        if (at.top < headerEnd || at.bottom > innerHeight - edge) place();
      }, 120);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      clearTimeout(calm);
      window.removeEventListener('scroll', onScroll);
    };
  }, [pick, host]);

  if (!shown) return null;
  const { name } = shown;
  const details = agentDetails[name];
  const phase = agentPhases.findIndex((p) => p.agents.includes(name));
  const Icon = icons[phase] ?? Network;
  const mine = steps?.flatMap((names, i) => (names.includes(name) ? [i] : [])) ?? [];
  const place = steps && steps.length > 1 && mine.length ? { steps: mine, of: steps.length } : null;

  return createPortal(
    <div ref={card} id={id} role="tooltip" data-open={pick !== null} className="agent-card glass rounded-3xl">
      <div key={name} className="agent-card-body p-5">
        <div className="flex items-start gap-3.5">
          <span className="bead bead-warm grid size-11 shrink-0 place-items-center text-[#2a1003]"><Icon size={21} aria-hidden="true" /></span>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold type-key">{phase < 0 ? 'Orchestration' : `Phase ${phase + 1} of ${agentPhases.length}: ${agentPhases[phase].name}`}</p>
            <p className="text-xl leading-tight font-bold font-stretch-semi-expanded"><span className="type-gradient">{name}</span></p>
          </div>
          <button type="button" onClick={onClose} aria-label="Close" className="agent-card-close -mt-2 -mr-2 size-11 shrink-0 place-items-center rounded-full active:bg-panel"><X size={20} aria-hidden="true" /></button>
        </div>
        <p className="mt-3 leading-snug">{details.does}</p>
        <ul className="mt-3 grid gap-1 text-[0.9375rem] leading-snug text-muted">
          {details.tasks.map((task) => (
            <li key={task} className="flex gap-2"><Check size={16} aria-hidden="true" className="mt-0.5 shrink-0 text-pass" />{task}</li>
          ))}
        </ul>
        <p className="mt-3 flex gap-2 text-[0.9375rem] leading-snug"><BadgeCheck size={17} aria-hidden="true" className="mt-0.5 shrink-0 text-warm" /><span><span className="font-semibold type-key-warm">Impact: </span>{details.impact}</span></p>
        <div className="mt-4 border-t border-line pt-3">
          <p className="text-sm font-semibold">Reports on</p>
          <ul className="mt-2 flex flex-wrap gap-1.5">
            {details.reports.map((topic, i) => <li key={topic} style={{ animationDelay: `${120 + i * 70}ms` }} className="agent-card-topic rounded-full border border-line bg-well px-2.5 py-0.5 text-sm">{topic}</li>)}
          </ul>
          <p className="mt-3 text-sm text-muted"><span className="font-semibold text-ink">Skills: </span>{details.skills.join(', ')}</p>
        </div>
        {place && (
          <div className="mt-3 text-sm">
            <p className="text-muted">{place.steps.length === 1 ? `Step ${place.steps[0] + 1}` : `Steps ${place.steps.map((s) => s + 1).join(' and ')}`} of {place.of} in this request</p>
            <span aria-hidden="true" className="mt-1.5 flex gap-1.5">{Array.from({ length: place.of }, (_, i) => <span key={i} style={{ animationDelay: `${200 + i * 80}ms` }} className={`agent-card-step h-1.5 flex-1 rounded-full ${place.steps.includes(i) ? 'agent-card-now' : 'bg-line'}`} />)}</span>
          </div>
        )}
      </div>
    </div>,
    document.body,
  );
}
