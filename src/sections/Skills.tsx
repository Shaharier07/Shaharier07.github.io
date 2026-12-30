import { useState } from 'react';
import { Section } from '../components/Section';
import { skillEvidence, skillGroups } from '../data/skills';

/** All skills stay visible. Choosing a project marks the ones it used, like a highlighter on a printed list. */
export function Skills() {
  const [chosen, setChosen] = useState<string | null>(skillEvidence[0].id);
  const evidence = skillEvidence.find((e) => e.id === chosen);
  return (
    <Section id="skills" title="Technical skills" lead="Choose a piece of work to highlight the skills it used.">
      <div role="group" aria-label="Highlight skills by project" className="flex flex-wrap gap-2.5">
        {skillEvidence.map((e) => (
          <button
            key={e.id}
            type="button"
            aria-pressed={chosen === e.id}
            onClick={() => setChosen(chosen === e.id ? null : e.id)}
            className="min-h-11 rounded-full border border-line bg-panel px-5 font-medium hover:border-accent aria-pressed:border-marker aria-pressed:bg-marker aria-pressed:text-marker-ink"
          >
            {e.label}
          </button>
        ))}
      </div>
      <p role="status" className="sr-only">{evidence ? `${evidence.label}: ${evidence.skills.join(', ')}` : 'No project chosen'}</p>
      <dl className="glass mt-8 rounded-2xl px-6 sm:px-9">
        {skillGroups.map((g) => (
          <div key={g.name} className="grid gap-x-10 gap-y-3 border-t border-line py-6 first:border-t-0 md:grid-cols-[15rem_1fr]">
            <dt className="text-xl leading-snug font-bold font-stretch-semi-expanded">{g.name}</dt>
            <dd>
              <ul className="-mx-2 flex flex-wrap gap-x-3 gap-y-1.5 text-lg">
                {g.skills.map((s) => (
                  <li
                    key={s}
                    data-marked={evidence?.skills.includes(s) || undefined}
                    className="rounded-md px-2 transition-colors duration-200 data-marked:bg-mark data-marked:font-semibold data-marked:text-accent"
                  >
                    {s}
                  </li>
                ))}
              </ul>
            </dd>
          </div>
        ))}
      </dl>
    </Section>
  );
}
