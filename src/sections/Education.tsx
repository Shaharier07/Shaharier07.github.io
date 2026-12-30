import { BookOpenText, GraduationCap } from 'lucide-react';
import { ExternalLink } from '../components/ExternalLink';
import { Section } from '../components/Section';
import { education, publications } from '../data/education';

export const Education = () => (
  <Section id="education" title="Education and publication">
    <div className="grid gap-5 lg:grid-cols-[1fr_1.3fr]">
      {education.map((e) => (
        <article key={e.degree} className="glass min-w-0 rounded-3xl p-6 sm:p-8">
          <GraduationCap size={34} strokeWidth={1.4} aria-hidden="true" className="text-accent" />
          <h3 className="mt-6 text-2xl leading-tight font-bold">{e.degree}</h3>
          <p className="mt-3 text-lg">{e.school}</p>
          <p className="mt-1 text-muted">{e.dates}</p>
        </article>
      ))}
      {publications.map((p) => (
        <article key={p.doi} className="glass min-w-0 rounded-3xl p-6 sm:p-8">
          <BookOpenText size={34} strokeWidth={1.4} aria-hidden="true" className="text-warm" />
          <h3 className="mt-6 text-2xl leading-tight font-bold">{p.title}</h3>
          <p className="mt-3 text-lg">{p.venue}</p>
          <p className="mt-1 text-muted">{p.role}, {p.year}</p>
          <p className="text-muted [overflow-wrap:anywhere]">DOI {p.doi}</p>
          <p className="mt-4"><ExternalLink href={`https://doi.org/${p.doi}`}>Read the paper</ExternalLink></p>
        </article>
      ))}
    </div>
  </Section>
);
