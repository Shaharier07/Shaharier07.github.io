import { ChevronDown, CircleDashed } from 'lucide-react';
import { useState } from 'react';
import { CheckList } from '../components/CheckList';
import { ExternalLink } from '../components/ExternalLink';
import { RequestPicker } from '../components/RequestPicker';
import { Section } from '../components/Section';
import { agentCount, aiCapabilities, aiPrinciples, aiRepo, aiWorkflow } from '../data/ai';

export function AiQuality() {
  const [open, setOpen] = useState(3);
  return (
    <Section id="ai" title="AI-driven testing" lead={`I built a QA team of ${agentCount} AI agents. A coordinator reads each testing request, starts only the agents it needs and checks their proof. Choose a request to see who starts.`}>
      <RequestPicker />
      <dl className="my-14 grid gap-x-12 gap-y-7 md:grid-cols-3">
        {aiPrinciples.map((p) => (
          <div key={p.name}><dt className="text-xl font-bold font-stretch-semi-expanded">{p.name}</dt><dd className="mt-1.5 text-muted">{p.text}</dd></div>
        ))}
      </dl>
      <div className="grid gap-x-20 gap-y-10 lg:grid-cols-[1.25fr_1fr] lg:grid-rows-[auto_1fr]">
        <div>
          <h3 className="text-2xl font-bold">AI testing workflow</h3>
          <ol className="glass mt-5 rounded-2xl px-5 sm:px-7">
            {aiWorkflow.map((step, i) => {
              const isOpen = open === i;
              return (
                <li key={step.name} className="border-t border-line first:border-t-0">
                  <h4>
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={`ai-step-${i}`}
                      onClick={() => setOpen(isOpen ? -1 : i)}
                      className="flex min-h-14 w-full items-center gap-4 py-2 text-left text-lg font-semibold hover:text-accent aria-expanded:text-accent"
                    >
                      <span className="w-5 text-muted tabular-nums">{i + 1}</span>
                      {step.name}
                      <ChevronDown size={20} aria-hidden="true" className={`ml-auto shrink-0 transition-transform motion-reduce:transition-none ${isOpen ? 'rotate-180' : ''}`} />
                    </button>
                  </h4>
                  <div id={`ai-step-${i}`} hidden={!isOpen} className="pb-6 pl-9">
                    <p className="max-w-[58ch]">{step.text}</p>
                    <dl className="mt-4 grid gap-4 sm:grid-cols-2">
                      <div><dt className="text-sm text-muted">Agents on it</dt><dd className="font-medium">{step.agents.join(', ')}</dd></div>
                      <div><dt className="text-sm text-muted">Skills they use</dt><dd className="font-medium">{step.skills.join(', ')}</dd></div>
                    </dl>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
          <div className="glass self-start rounded-2xl p-6 sm:p-8 lg:row-span-2">
            <h3 className="text-2xl font-bold">Implemented</h3>
            <p className="mt-1.5 text-muted">In the public repository today</p>
            <h4 className="mt-6 mb-3 font-bold">AI QA agents</h4>
            <CheckList items={aiCapabilities.agents} />
            <h4 className="mt-7 mb-3 font-bold">Reusable QA skills and capabilities</h4>
            <CheckList items={aiCapabilities.skills} />
            <p className="mt-7"><ExternalLink href={aiRepo}>View QA-agent-skills</ExternalLink></p>
          </div>
          <div className="self-start rounded-2xl border border-dashed border-line p-6 sm:p-8">
            <h3 className="text-2xl font-bold">Planned</h3>
            <p className="mt-1.5 text-muted">A test case management application, not built yet</p>
            <ul className="mt-5 grid gap-x-8 gap-y-2.5 sm:grid-cols-2">
              {aiCapabilities.planned.map((item) => (
                <li key={item} className="flex gap-3"><CircleDashed size={19} aria-hidden="true" className="mt-1 shrink-0 text-muted" />{item}</li>
              ))}
            </ul>
          </div>
      </div>
    </Section>
  );
}
