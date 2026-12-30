import { CodeTabs } from '../components/CodeTabs';
import { RepoCard } from '../components/RepoCard';
import { Section } from '../components/Section';
import { automationSkills, automationSteps } from '../data/automation';

export const Automation = () => (
  <Section id="automation" title="Automation engineering" lead="How the framework is designed to turn a written test case into an automated one, with code from the repository.">
    <ol className="grid gap-x-6 gap-y-6 sm:grid-cols-2 lg:grid-cols-5">
      {automationSteps.map((s, i) => (
        <li key={s.name} className="border-t-2 border-accent pt-4">
          <h3 className="text-lg font-bold">{i + 1}. {s.name}</h3>
          <p className="mt-1.5 text-[0.9688rem] text-muted">{s.text}</p>
        </li>
      ))}
    </ol>
    <div className="mt-14 grid gap-8 lg:grid-cols-[1fr_1.6fr]">
      <div className="grid content-start gap-10">
        <div>
          <h3 className="text-xl font-bold">What I work with</h3>
          <ul className="mt-4 grid gap-x-6 border-b border-line sm:grid-cols-2">
            {automationSkills.map((s) => <li key={s} className="border-t border-line py-2 font-medium">{s}</li>)}
          </ul>
        </div>
        <RepoCard name="Automation-Framework" />
      </div>
      <CodeTabs />
    </div>
  </Section>
);
