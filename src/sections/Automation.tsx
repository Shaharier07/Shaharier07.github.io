import { useState } from 'react';
import { CodeTabs } from '../components/CodeTabs';
import { FileFlow } from '../components/process/FileFlow';
import { RepoCard } from '../components/RepoCard';
import { Section } from '../components/Section';
import { automationSkills, automationSteps, skillSteps } from '../data/automation';

export function Automation() {
  const [stage, setStage] = useState(3);
  return (
    <Section id="automation" title="Automation engineering" lead="How the framework is designed to turn a written test case into an automated one, with code from the repository.">
      <FileFlow stage={stage} onStage={setStage} />
      <div className="mt-10"><CodeTabs stage={stage} onStage={setStage} /></div>
      <div className="mt-12 grid items-start gap-x-14 gap-y-10 lg:grid-cols-[1.6fr_1fr]">
        <div>
          <h3 className="text-xl font-bold">What I work with</h3>
          <p className="mt-1.5 text-muted">The marks show at which of the five files each one is at work.</p>
          <ul className="mt-4 grid gap-x-10 sm:grid-cols-2">
            {automationSkills.map((skill) => (
              <li key={skill} data-lit={skillSteps[skill].includes(stage)} className="tool">
                {skill}
                <span className="sr-only">: {skillSteps[skill].map((s) => automationSteps[s].name).join(', ')}</span>
                <span aria-hidden="true" className="tool-marks">{automationSteps.map((s, i) => <i key={s.name} data-on={skillSteps[skill].includes(i)} data-now={i === stage} />)}</span>
              </li>
            ))}
          </ul>
        </div>
        <RepoCard name="Automation-Framework" />
      </div>
    </Section>
  );
}
