import { Capabilities } from '../components/process/Capabilities';
import { Lights } from '../components/process/draw';
import { Principles } from '../components/process/Principles';
import { Workflow } from '../components/process/Workflow';
import { RequestPicker } from '../components/RequestPicker';
import { Section } from '../components/Section';
import { agentCount } from '../data/ai';

export const AiQuality = () => (
  <Section id="ai" title="AI-driven testing" lead={`I built a QA team of ${agentCount} AI agents. A coordinator reads each testing request, starts only the agents it needs and checks their proof. Choose a request to see who starts.`}>
    <RequestPicker />
    <Lights />
    <Principles />
    <Workflow />
    <Capabilities />
  </Section>
);
