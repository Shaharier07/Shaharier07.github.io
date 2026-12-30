import { GraduationCap } from 'lucide-react';
import type { CSSProperties } from 'react';
import { StudyPath } from '../components/connect/StudyPath';
import { ExternalLink } from '../components/ExternalLink';
import { Section } from '../components/Section';
import { education, publications } from '../data/education';

const [from, to] = education[0].dates.match(/\d{4}/g)!.map(Number);
const years = { from, to, paper: Number(publications[0].year) };

export const Education = () => (
  <Section id="education" title="Education and publication">
    <div className="study">
      <StudyPath years={years} className="max-md:hidden" />
      <div className="study-texts">
        <div className="study-column">
          <StudyPath years={years} part="study" className="md:hidden" />
          {education.map((e) => (
            <article key={e.degree} className="rise min-w-0" style={{ '--i': 3 } as CSSProperties}>
              <h3 className="text-2xl leading-tight font-bold"><GraduationCap size={34} strokeWidth={1.4} aria-hidden="true" className="mb-3 text-accent" />{e.degree}</h3>
              <p className="mt-3 text-lg">{e.school}</p>
              <p className="mt-1 text-muted">{e.dates}</p>
            </article>
          ))}
        </div>
        <div className="study-column">
          <StudyPath years={years} part="paper" className="md:hidden" />
          {publications.map((p) => (
            <article key={p.doi} className="rise min-w-0" style={{ '--i': 6 } as CSSProperties}>
              <h3 className="text-2xl leading-tight font-bold">{p.title}</h3>
              <p className="mt-3 text-lg">{p.venue}</p>
              <p className="mt-1 text-muted">{p.role}, {p.year}</p>
              {/* A long DOI breaks after its slash, not in the middle of a number. */}
              <p className="text-muted wrap-anywhere">DOI {p.doi.split('/')[0]}/<wbr />{p.doi.split('/').slice(1).join('/')}</p>
              <p className="mt-4"><ExternalLink href={`https://doi.org/${p.doi}`}>Read the paper</ExternalLink></p>
            </article>
          ))}
          <p className="study-note">Drawn from the title, not a figure of the paper.</p>
        </div>
      </div>
    </div>
  </Section>
);
