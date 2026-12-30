import { UserRound } from 'lucide-react';
import { site } from '../data/site';
import { asset } from '../utils/asset';
import { AgentField } from './AgentField';

/** The large framed photo in the hero, with the AI agent team circling behind it. */
export const Portrait = () => (
  <figure className="relative mx-auto w-full max-w-92 max-lg:order-first sm:max-w-104 lg:w-[min(32rem,43vw)] lg:max-w-none">
    <div aria-hidden="true" className="portrait-light" />
    <div className="portrait-orbit"><AgentField around /></div>
    <div className="glass portrait-frame rounded-[2.5rem] p-2.5 sm:p-3">
      <div className="relative aspect-4/5 overflow-hidden rounded-[1.9rem]">
        {site.photo ? (
          <img
            src={asset(site.photo)}
            alt={`Portrait of ${site.name}`}
            width={1200}
            height={1500}
            fetchPriority="high"
            style={{ objectPosition: site.photoFocus }}
            className="size-full object-cover"
          />
        ) : (
          <div className="grid size-full place-content-center justify-items-center gap-4 bg-well pb-20">
            <UserRound size={92} strokeWidth={0.9} aria-hidden="true" className="text-muted" />
            <span aria-hidden="true" className="text-5xl font-bold font-stretch-semi-expanded">{site.initials}</span>
            {site.showPlaceholders && <span className="text-muted">Add your photo in src/data/site.ts</span>}
          </div>
        )}
        <figcaption className="glass glass-bar absolute inset-x-3 bottom-3 rounded-3xl px-4 py-3 min-[360px]:px-5 sm:inset-x-4 sm:bottom-4 sm:px-6 sm:py-4">
          <p className="text-base leading-tight font-bold whitespace-nowrap font-stretch-semi-expanded min-[360px]:text-xl sm:text-2xl">{site.name}</p>
          <p className="mt-0.5 text-muted">{site.role}{site.company && ` at ${site.company}`}</p>
        </figcaption>
      </div>
    </div>
  </figure>
);
