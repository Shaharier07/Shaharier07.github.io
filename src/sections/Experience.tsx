import { CheckList } from '../components/CheckList';
import { Placeholder } from '../components/Placeholder';
import { Section } from '../components/Section';
import { jobs } from '../data/experience';

export const Experience = () => (
  <Section id="experience" title="Professional experience" lead="From trainee to SQA Lead at 6amTech, where I started in June 2022.">
    <ol className="border-l-2 border-line">
      {jobs.map((job) => (
        <li key={`${job.role}-${job.company}`} className="relative grid gap-x-12 gap-y-6 pb-12 pl-8 last:pb-0 md:pl-12 lg:grid-cols-[17rem_1fr]">
          <span aria-hidden="true" className={`bead absolute top-1.5 -left-[9px] size-4 ${job.current ? 'bead-warm' : 'opacity-70'}`} />
          <div>
            <h3 className="text-2xl font-bold">{job.role}</h3>
            <p className="mt-1 text-lg">{job.company ?? <Placeholder>Add company name</Placeholder>}</p>
            {job.current && <p className="mt-3 font-semibold text-warm">Current position</p>}
            {job.experience && <p className="text-muted">{job.experience}</p>}
            <p className="mt-2 text-muted">{job.dates ?? <Placeholder>Add start date</Placeholder>}</p>
          </div>
          <CheckList items={job.duties} columns />
        </li>
      ))}
    </ol>
  </Section>
);
