import { Section } from '../components/Section';
import { releaseStages } from '../data/leadership';

export const Leadership = () => (
  <Section id="leadership" title="SQA leadership" lead="Leading SQA means answering five questions in every release, and making sure the team can answer them too.">
    <ol className="grid gap-y-10 lg:grid-cols-5">
      {releaseStages.map((stage) => (
        <li key={stage.name} className="relative border-l-2 border-line pl-6 lg:border-t-2 lg:border-l-0 lg:pt-7 lg:pr-5 lg:pl-0">
          <span aria-hidden="true" className="absolute top-1.5 -left-[9px] bead size-4 lg:-top-[9px] lg:left-0" />
          <h3 className="text-2xl font-bold">{stage.name}</h3>
          <p className="mt-1.5 font-medium text-accent lg:min-h-14">{stage.question}</p>
          <dl className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-1">
            {stage.items.map((item) => (
              <div key={item.name}>
                <dt className="leading-snug font-bold">{item.name}</dt>
                <dd className="mt-1 text-[0.9688rem] text-muted">{item.text}</dd>
              </div>
            ))}
          </dl>
        </li>
      ))}
    </ol>
  </Section>
);
