import { Download } from 'lucide-react';
import { ButtonLink } from '../components/Button';
import { GitHubIcon, LinkedInIcon } from '../components/icons';
import { Portrait } from '../components/Portrait';
import { site } from '../data/site';
import { asset } from '../utils/asset';

const social = 'inline-flex min-h-11 items-center gap-2.5 font-semibold hover:text-accent';

export const Hero = () => (
  <section id="home" tabIndex={-1} aria-labelledby="hero-title" className="overflow-x-clip">
    <div className="shell grid gap-12 pt-10 lg:grid-cols-[1fr_auto] lg:items-center lg:gap-14 lg:pt-14">
      <div className="relative z-10">
        <h1 id="hero-title" className="text-[clamp(2rem,1.2rem+2.75vw,3.35rem)] leading-[1.05] font-semibold tracking-tight">{site.headline}</h1>
        <p className="mt-6 max-w-[56ch] text-lg text-muted">{site.supporting}</p>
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
    <div className="shell pt-16">
      <ul className="glass grid grid-cols-2 gap-x-8 rounded-3xl px-6 py-4 sm:px-8 lg:flex lg:justify-between">
        {site.facts.map((fact) => (
          <li key={fact} className="py-2 text-lg leading-snug font-semibold font-stretch-semi-expanded first:col-span-2">{fact}</li>
        ))}
      </ul>
    </div>
  </section>
);
