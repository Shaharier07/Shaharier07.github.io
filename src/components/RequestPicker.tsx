import { useId, useState } from 'react';
import { agentPhases, agentRequests, type AgentStep } from '../data/ai';
import { AgentNetwork } from './AgentNetwork';

const agentsIn = (step: AgentStep) =>
  step.phases ? agentPhases.filter((p) => step.phases!.includes(p.name)).flatMap((p) => p.agents) : step.agents;

/** Request picker: choose a testing request and see which agents the coordinator starts, and in what order. */
export function RequestPicker() {
  const [index, setIndex] = useState(agentRequests.length - 1);
  const name = useId();
  const chosen = agentRequests[index];
  return (
    <div className="glass grid overflow-hidden rounded-3xl lg:grid-cols-[1fr_1.1fr] xl:grid-cols-[1fr_1.35fr_1.15fr]">
      <fieldset className="min-w-0 p-6 sm:p-8">
        <legend className="float-left mb-4 w-full text-2xl font-bold font-stretch-semi-expanded">Choose a request</legend>
        <div className="clear-both grid gap-2">
          {agentRequests.map((r, i) => (
            <label
              key={r.request}
              className="relative flex min-h-12 cursor-pointer items-center rounded-2xl border border-line bg-panel px-5 py-2.5 text-lg leading-snug font-medium hover:border-accent has-checked:border-marker has-checked:bg-marker has-checked:text-marker-ink has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent"
            >
              <input type="radio" name={name} checked={i === index} onChange={() => setIndex(i)} className="absolute inset-0 cursor-pointer opacity-0" />
              {r.request}
            </label>
          ))}
        </div>
      </fieldset>
      <div className="relative h-96 sm:h-[28rem] lg:order-last lg:col-span-2 xl:order-none xl:col-span-1 xl:h-auto">
        <AgentNetwork steps={chosen.steps.map(agentsIn)} />
      </div>
      <div aria-live="polite" className="bg-well p-6 sm:p-8 xl:min-h-[41rem]">
        <h3 className="text-2xl font-bold">Agents that start, in order</h3>
        <ol key={index} data-testid="agent-chain" className="mt-6">
          {chosen.steps.map((step, i) => (
            <li key={i} style={{ animationDelay: `${i * 90}ms` }} className="chain-step relative pb-5 pl-9 last:pb-0 not-last:before:absolute not-last:before:top-4 not-last:before:bottom-[-0.5rem] not-last:before:left-[7px] not-last:before:w-0.5 not-last:before:bg-line">
              <span aria-hidden="true" className="absolute top-1.5 left-0 bead bead-warm size-4" />
              <p className="text-lg leading-snug font-bold">{step.agents.join(' and ')}</p>
              <p className="text-muted">{step.does}</p>
            </li>
          ))}
        </ol>
        {chosen.ifNeeded.length > 0 && (
          <p className="mt-6 border-t border-line pt-4"><span className="text-muted">Joins only if needed: </span>{chosen.ifNeeded.join(', ')}</p>
        )}
      </div>
    </div>
  );
}
