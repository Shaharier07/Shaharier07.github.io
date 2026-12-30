import type { CSSProperties } from 'react';
import { aiCapabilities, aiRepo } from '../../data/ai';
import { ExternalLink } from '../ExternalLink';
import { GitHubIcon } from '../icons';
import { Stage } from '../Stage';

/** The height of a row and of a heading, in px. Fixed, so that the wires meet the names without measuring. */
const [ROW, HEAD] = [44, 56];
const { agents, skills, planned } = aiCapabilities;
const height = HEAD + skills.length * ROW;

const Wire = ({ d, n }: { d: string; n: number }) => (
  <>
    <path d={d} className="wire" />
    <path d={d} pathLength={100} className="wire-light" style={{ '--n': n } as CSSProperties} />
  </>
);

type Group = { name: string; items: string[]; tone: 'warm' | 'cool'; first: number };
const groups: Group[] = [
  { name: 'AI QA agents', items: agents, tone: 'warm', first: 0 },
  { name: 'Reusable QA skills and capabilities', items: skills, tone: 'cool', first: agents.length },
];

/** Where the rows of a group are beside the repository. The shorter list stands in the middle. */
const offset = (g: Group) => (height - HEAD - g.items.length * ROW) / 2;

function Branch({ group }: { group: Group }) {
  const { items, tone, first } = group;
  const left = tone === 'warm';
  const x = (at: number) => (left ? 88 - at : at);
  return (
    <>
      <svg aria-hidden="true" width="88" height={height} viewBox={`0 0 88 ${height}`} className={`tone-${tone} shrink-0 max-md:hidden max-lg:-mx-3 ${left ? 'order-2' : 'order-4'}`}>
        {items.map((item, i) => {
          const y = offset(group) + HEAD + (i + 0.5) * ROW;
          return <Wire key={item} n={first + i} d={`M${x(0)} ${height / 2}C${x(50)} ${height / 2} ${x(34)} ${y} ${x(88)} ${y}`} />;
        })}
      </svg>
      <div className={`relative min-w-0 max-md:pl-11 ${left ? 'md:order-1' : 'md:order-5'}`} style={{ '--top': `${offset(group)}px` } as CSSProperties}>
        <svg aria-hidden="true" width="44" height={HEAD + items.length * ROW} className={`absolute top-0 left-0 overflow-visible md:hidden tone-${tone}`}>
          {items.map((item, i) => <Wire key={item} n={first + i} d={`M${left ? 14 : 5} ${left ? -8 : -32 - HEAD - agents.length * ROW}V${HEAD + (i + 0.5) * ROW - 14}q0 14 14 14H42`} />)}
        </svg>
        <div className="md:pt-(--top)">
          <h4 style={{ height: HEAD }} className={`flex items-center leading-snug font-bold ${left ? 'md:justify-end md:text-right' : ''}`}>{group.name}</h4>
          <ul>
            {items.map((item) => (
              <li key={item} style={{ height: ROW }} className={`flex items-center gap-3 leading-tight font-medium ${left ? 'md:flex-row-reverse md:text-right' : ''}`}>
                <span aria-hidden="true" className={`bead size-3.5 shrink-0 ${left ? 'bead-warm' : ''}`} />{item}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </>
  );
}

/** Two states side by side: what exists is lit and wired to the repository, what is planned has no light and no wire yet. */
export const Capabilities = () => (
  <Stage className="mt-14 grid items-center gap-y-0 md:mt-20 xl:grid-cols-[1fr_3.5rem_18.5rem]">
    <div className="glass glass-still rounded-3xl p-5 sm:p-8">
      <h3 className="text-2xl font-bold">Implemented</h3>
      <p className="mt-1.5 text-muted">In the public repository today</p>
      <div className="mt-6 grid gap-y-6 md:flex md:items-start md:justify-center">
        <div style={{ '--mid': `${height / 2}px` } as CSSProperties} className="flex items-center gap-4 md:order-3 md:mt-[calc(var(--mid)-3.25rem)] md:w-28 md:shrink-0 md:flex-col lg:w-36">
          <span aria-hidden="true" className="grid-hub max-md:size-16! md:[&>svg]:size-9"><GitHubIcon /></span>
          <p className="min-[22rem]:whitespace-nowrap"><ExternalLink href={aiRepo}>View QA-agent-skills</ExternalLink></p>
        </div>
        {groups.map((group) => <Branch key={group.name} group={group} />)}
      </div>
    </div>
    {/* The plug that is not in its socket yet. */}
    <svg aria-hidden="true" viewBox="0 0 56 24" className="hidden w-14 xl:block"><path d="M0 12H13M13 5V19M13 8h7M13 16h7" className="d-outline" /><path d="M34 5a7 7 0 0 1 0 14z" className="d-outline" /><path d="M42 12H56" className="d-dashed" /></svg>
    <svg aria-hidden="true" viewBox="0 0 24 56" className="ml-10 h-14 xl:hidden"><path d="M12 0V13M5 13H19M8 13v7M16 13v7" className="d-outline" /><path d="M5 34a7 7 0 0 0 14 0z" className="d-outline" /><path d="M12 42V56" className="d-dashed" /></svg>
    <div className="planned rounded-3xl p-5 sm:p-8 xl:p-6">
      <h3 className="text-2xl font-bold">Planned</h3>
      <p className="mt-1.5 text-muted">A test case management application, not built yet</p>
      <ul className="mt-5 grid gap-x-8 sm:max-xl:grid-cols-2">
        {planned.map((item) => <li key={item} className="flex min-h-11 items-center gap-3 py-1 leading-tight"><span aria-hidden="true" className="planned-dot" />{item}</li>)}
      </ul>
    </div>
  </Stage>
);
