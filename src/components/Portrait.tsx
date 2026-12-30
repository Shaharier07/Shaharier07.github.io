import { UserRound } from 'lucide-react';
import { site } from '../data/site';
import { asset } from '../utils/asset';
import { AgentField } from './AgentField';

/** The large framed photo in the hero, with the AI agent team circling behind it. */
export const Portrait = () => (
  <figure className="relative mx-auto w-full max-w-92 max-lg:order-first sm:max-w-104 lg:w-[min(32rem,43vw)] lg:max-w-none">
    <div aria-hidden="true" className="portrait-light" />
    {/* The lights of the agents fade out before the drawing ends. */}
    <div className="portrait-orbit [mask-composite:intersect] [mask-image:linear-gradient(to_right,transparent_2%,#000_15%,#000_89%,transparent),linear-gradient(to_top,transparent,#000_11%,#000_92%,transparent)]"><AgentField around /></div>
    <div className="glass portrait-frame rounded-[2.5rem] p-2.5 sm:p-3">
      <div className="@container relative aspect-4/5 overflow-hidden rounded-[1.9rem]">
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
        <figcaption className="glass glass-bar absolute inset-x-3 bottom-3 rounded-3xl px-4 py-3 @[18.5rem]:px-5 @[23rem]:inset-x-4 @[23rem]:bottom-4 @[23rem]:px-6 @[23rem]:py-4">
          <p className="text-base leading-tight font-bold whitespace-nowrap font-stretch-semi-expanded @[18.5rem]:text-xl @[23rem]:text-2xl">{site.name}</p>
          <p className="mt-0.5 text-muted">{site.role}{site.company && ` at ${site.company}`}</p>
        </figcaption>
      </div>
    </div>
  </figure>
);
