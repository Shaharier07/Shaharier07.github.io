import { Download } from 'lucide-react';
import { ButtonLink } from '../components/Button';
import { Highlight } from '../components/Highlight';
import { GitHubIcon, LinkedInIcon } from '../components/icons';
import { FactLine } from '../components/journey/FactLine';
import { Portrait } from '../components/Portrait';
import { site } from '../data/site';
import { useLive } from '../hooks/useLive';
import { asset } from '../utils/asset';

const social = 'inline-flex min-h-11 items-center gap-2.5 font-semibold hover:text-accent active:text-accent';

export function Hero() {
  const { ref } = useLive<HTMLElement>();
  return (
    <section ref={ref} data-stage="" id="home" tabIndex={-1} aria-labelledby="hero-title" className="overflow-x-clip">
      <div className="shell grid gap-12 pt-10 min-[45rem]:max-lg:landscape:grid-cols-[1fr_40%] min-[45rem]:max-lg:landscape:gap-10 lg:grid-cols-[1fr_auto] lg:items-center lg:gap-14 lg:pt-14">
        <div className="relative z-10 min-[45rem]:max-lg:landscape:order-first">
          <h1 id="hero-title" className="text-[clamp(2rem,1.2rem+2.75vw,3.35rem)] leading-[1.05] font-semibold tracking-tight">
            <Highlight text={site.headline} words={site.headlineWords} className="type-gradient" />
          </h1>
          <p className="mt-6 max-w-[56ch] text-lg text-muted"><Highlight text={site.supporting} words={['AI agents', 'test automation']} /></p>
          <div className="mt-8 flex flex-wrap gap-3">
            <ButtonLink href="/#projects">View My Projects</ButtonLink>
            <ButtonLink href={asset(site.resumeFile)} variant="secondary" download><Download size={18} aria-hidden="true" />Download Resume</ButtonLink>
            <ButtonLink href="/#contact" variant="secondary">Contact Me</ButtonLink>
          </div>
          <div className="mt-5 flex gap-7">
            <a className={social} href={site.github} target="_blank" rel="noopener noreferrer"><GitHubIcon />GitHub<span className="sr-only"> (opens in a new tab)</span></a>
            <a className={social} href={site.linkedin} target="_blank" rel="noopener noreferrer"><LinkedInIcon />LinkedIn<span className="sr-only"> (opens in a new tab)</span></a>
          </div>
        </div>
        <Portrait />
      </div>
      <div className="shell pt-12 lg:pt-8"><FactLine /></div>
    </section>
  );
}
