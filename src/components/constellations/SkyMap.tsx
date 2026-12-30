import { useState } from 'react';
import { useCycle } from '../../hooks/useCycle';
import { useLive } from '../../hooks/useLive';
import { Constellation } from './Constellation';
import { constellations, hasMap, related, usedIn, works } from './sky';
import { SkyChart } from './SkyChart';

type Pick = { work: string } | { group: number } | { skill: string } | null;

const tell = (pick: Pick) => {
  if (!pick) return null;
  if ('work' in pick) {
    const { label, groups } = works.find((w) => w.id === pick.work)!;
    return { kind: 'Piece of work', name: label, text: `Skills from: ${groups.map((g) => constellations[g].name).join(', ')}` };
  }
  if ('group' in pick) {
    const { name, skills } = constellations[pick.group];
    const used = works.filter((w) => w.groups.includes(pick.group)).map((w) => w.label);
    const links = related(pick.group).map((g) => constellations[g].name);
    return {
      kind: 'Constellation', name,
      text: [used.length ? `Used in: ${used.join(', ')}.` : `Skills: ${skills.join(', ')}.`, links.length && `Linked to: ${links.join(', ')}.`].filter(Boolean).join(' '),
    };
  }
  const used = usedIn(pick.skill).map((w) => w.label);
  const groups = constellations.filter((c) => c.skills.includes(pick.skill)).map((c) => c.name);
  return { kind: 'Skill', name: pick.skill, text: used.length ? `Used in: ${used.join(', ')}` : `Part of: ${groups.join(', ')}` };
};

/** The skills as a star map. It shows one piece of work after the other, until the visitor chooses something. */
export function SkyMap() {
  const { ref, live } = useLive<HTMLDivElement>();
  const [busy, setBusy] = useState(false);
  const [hovered, setHovered] = useState<string | null>(null);
  const [focused, setFocused] = useState<string | null>(null);
  const over = hovered ?? focused;
  const [step, stopTour, touring] = useCycle(works.length, live && !busy, 6500);
  const [chosen, setChosen] = useState<Pick>(null);
  const pick: Pick = touring ? { work: works[step].id } : chosen;
  const [work, group, skill] = [pick && 'work' in pick ? pick.work : null, pick && 'group' in pick ? pick.group : null, pick && 'skill' in pick ? pick.skill : null];
  const lit = works.filter((w) => (skill ? w.skills.includes(skill) : w.id === work));
  const near = over ? usedIn(over) : [];
  const readout = tell(over ? { skill: over } : pick);

  const choose = (next: Pick) => {
    stopTour(step);
    setChosen(JSON.stringify(next) === JSON.stringify(pick) ? null : next);
  };
  const spoken = !pick ? 'No project chosen' : work ? `${tell(pick)!.name}: ${works.find((w) => w.id === work)!.skills.join(', ')}` : `${tell(pick)!.name}. ${tell(pick)!.text}`;

  return (
    <div ref={ref} data-stage="" onPointerEnter={() => setBusy(true)} onPointerLeave={() => setBusy(false)} onFocus={() => setBusy(true)} onBlur={() => setBusy(false)}>
      <div role="group" aria-label="Highlight skills by project" className="flex flex-wrap gap-2.5">
        {works.map((w) => (
          <button
            key={w.id}
            type="button"
            aria-pressed={work === w.id}
            data-near={near.includes(w) || undefined}
            onClick={() => choose({ work: w.id })}
            className="min-h-11 rounded-full border border-line bg-panel px-5 py-2 leading-snug font-medium text-balance hover:border-accent active:border-accent aria-pressed:border-marker aria-pressed:bg-marker aria-pressed:text-marker-ink data-near:border-warm data-near:not-aria-pressed:text-warm"
          >
            {w.label}
          </button>
        ))}
      </div>
      <p role="status" className="sr-only">{touring ? '' : spoken}</p>
      <div className="sky glass mt-8 rounded-3xl" data-map={hasMap || undefined} data-busy={pick !== null || undefined}>
        <div className="sky-sheet">
          {hasMap && <><SkyChart sheet="wide" group={group} lit={lit} /><SkyChart sheet="tall" group={group} lit={lit} /></>}
          {constellations.map((c, i) => (
            <Constellation
              key={c.name}
              index={i}
              state={group === i ? 'chosen' : group !== null && related(group).includes(i) ? 'linked' : undefined}
              chosen={group}
              lit={lit}
              skill={skill}
              over={over}
              onGroup={() => choose({ group: i })}
              onSkill={(s) => {
                setHovered(null);
                setFocused(null);
                choose({ skill: s });
              }}
              onHover={setHovered}
              onFocus={(s) => {
                setFocused(s);
                // The keyboard was used last, so a resting mouse no longer counts.
                if (s) setHovered(null);
              }}
            />
          ))}
        </div>
        <div className="sky-readout" data-pinned={(!touring && pick !== null) || undefined}>
          {readout
            ? <p key={readout.name}><span className="text-muted">{readout.kind}</span> <strong>{readout.name}</strong> <span className="sky-readout-text">{readout.text}</span></p>
            : <p>Choose a constellation, a skill or a piece of work.</p>}
          {touring && <p className="text-muted">You can also choose a constellation or a skill.</p>}
        </div>
      </div>
    </div>
  );
}
