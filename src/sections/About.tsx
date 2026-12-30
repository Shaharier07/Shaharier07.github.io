import { Section } from '../components/Section';
import { about } from '../data/about';

export const About = () => (
  <Section id="about" title="About me">
    <div className="grid gap-12 lg:grid-cols-[1.25fr_1fr] lg:gap-20">
      <div>
        <p className="text-[clamp(1.25rem,1.1rem+0.7vw,1.6rem)] leading-snug font-medium">{about.lead}</p>
        <div className="mt-8 grid max-w-[65ch] gap-5 text-muted">{about.summary.map((p) => <p key={p}>{p}</p>)}</div>
      </div>
      <dl className="grid content-start gap-7">
        {about.topics.map((t) => (
          <div key={t.title}>
            <dt className="text-xl font-bold font-stretch-semi-expanded">{t.title}</dt>
            <dd className="mt-1.5 text-muted">{t.text}</dd>
          </div>
        ))}
      </dl>
    </div>
  </Section>
);
