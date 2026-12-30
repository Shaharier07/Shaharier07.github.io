import { Highlight } from '../components/Highlight';
import { QualityLens } from '../components/journey/QualityLens';
import { Section } from '../components/Section';
import { about } from '../data/about';

export const About = () => (
  <Section id="about" title="About me">
    <div className="grid gap-x-20 gap-y-8 lg:grid-cols-[1.2fr_1fr]">
      <p className="rise text-[clamp(1.25rem,1.1rem+0.7vw,1.6rem)] leading-snug font-medium">{about.lead}</p>
      <div className="rise grid max-w-[65ch] gap-4 text-muted">
        {about.summary.map((p) => <p key={p}><Highlight text={p} words={[about.lens]} /></p>)}
      </div>
    </div>
    <QualityLens />
  </Section>
);
