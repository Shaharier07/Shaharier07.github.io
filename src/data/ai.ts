/** Everything under "implemented" exists in https://github.com/Shaharier07/QA-agent-skills */
export const aiRepo = 'https://github.com/Shaharier07/QA-agent-skills';

export const agentPhases = [
  { name: 'Strategy', agents: ['Project context analyzer', 'Test architect', 'QA manager agent', 'QA lead agent'] },
  { name: 'Test planning', agents: ['Test planning agent', 'QA test analyst', 'Test data agent'] },
  { name: 'Readiness', agents: ['Environment readiness agent'] },
  {
    name: 'Functional execution',
    agents: [
      'QA engineer', 'Exploratory testing agent', 'API testing agent', 'Calculation logic agent',
      'React integration agent', 'Database validation agent', 'Edge case agent', 'SDET automation engineer',
    ],
  },
  {
    name: 'Specialist testing',
    agents: [
      'Security testing agent', 'Accessibility agent', 'Cross-browser agent', 'Responsive and theme agent',
      'RTL and localization agent', 'Visual regression agent', 'Performance agent',
    ],
  },
  { name: 'Evidence validation', agents: ['Evidence validation agent', 'QA checker', 'Automation code review agent'] },
  { name: 'Defect triage', agents: ['Failure triage agent', 'Bug reporting agent'] },
  { name: 'Regression and retesting', agents: ['Regression impact agent', 'Retest validation agent'] },
  { name: 'Release readiness', agents: ['Coverage audit agent', 'QA reporting agent'] },
];

/** The specialists above plus the coordinator. */
export const agentCount = agentPhases.reduce((sum, p) => sum + p.agents.length, 0) + 1;

export const aiWorkflow = [
  {
    name: 'Requirement Analysis',
    text: 'Reads the project first: its roles, modules, business rules and gaps in the requirements.',
    agents: ['Project context analyzer', 'QA Analyst Agent'],
    skills: ['Hero Skill', 'Functional testing'],
  },
  {
    name: 'Test Case Analysis',
    text: 'Chooses the test methods by risk, then writes positive, negative, boundary and edge cases.',
    agents: ['Test Architect Agent', 'QA Analyst Agent'],
    skills: ['Testing methodology strategist', 'Edge case discovery'],
  },
  {
    name: 'AI-Assisted Exploratory Testing',
    text: 'Explores the application in a real browser and records which pages and actions were covered.',
    agents: ['Exploratory testing agent', 'QA Engineer Agent'],
    skills: ['Autonomous exploratory testing', 'Page and action coverage'],
  },
  {
    name: 'Issue Identification',
    text: 'Separates application bugs from script, data and environment problems, then removes duplicates.',
    agents: ['Failure triage agent', 'Bug reporting agent'],
    skills: ['Root cause analysis', 'Issue Deduplication'],
  },
  {
    name: 'Evidence Collection',
    text: 'Keeps the original screenshot and adds an annotated copy that points at the problem.',
    agents: ['Evidence validation agent', 'QA checker'],
    skills: ['Screenshot Annotation', 'Evidence naming'],
  },
  {
    name: 'Testing History Management',
    text: 'Saves every run per project, so later runs can retest old issues and see what changed.',
    agents: ['Coordinator', 'Retest validation agent'],
    skills: ['Retesting Skill', 'Regression Testing Skill'],
  },
  {
    name: 'Reporting',
    text: 'Reports results, confirmed bugs, blockers and coverage gaps with a readiness assessment.',
    agents: ['Coverage audit agent', 'QA reporting agent', 'QA Lead Agent'],
    skills: ['Test coverage analysis'],
  },
];

export const aiCapabilities = {
  agents: ['QA Engineer Agent', 'QA Analyst Agent', 'SDET Agent', 'Test Architect Agent', 'QA Lead Agent'],
  skills: [
    'Hero Skill for orchestration', 'Retesting Skill', 'Regression Testing Skill', 'Test Case Analysis',
    'Issue Deduplication', 'Screenshot Annotation', 'Uses connected MCP tools',
  ],
  planned: [
    'Test cases from Figma designs', 'Test cases from screenshots', 'Base URL analysis', 'Standard Excel export',
  ],
};

export type AgentStep = {
  agents: string[];
  /** Lights up whole phases in the graphic, when a step has no fixed agents. */
  phases?: string[];
  does: string;
};

/** From the routing table of the coordinator agent. Agents in one step work side by side. Names must match `agentPhases`. */
export const agentRequests: { request: string; steps: AgentStep[]; ifNeeded: string[] }[] = [
  {
    request: 'Write test cases from these requirements',
    steps: [{ agents: ['QA test analyst'], does: 'Finds gaps and conflicts in the requirements, then writes the cases.' }],
    ifNeeded: ['Test data agent'],
  },
  {
    request: 'Test this UI change',
    steps: [
      { agents: ['QA engineer'], does: 'Tests the changed screens and their actions.' },
      { agents: ['Responsive and theme agent', 'Visual regression agent'], does: 'Compare screen sizes, themes and the earlier look.' },
    ],
    ifNeeded: ['Cross-browser agent', 'Accessibility agent', 'RTL and localization agent'],
  },
  {
    request: 'Check the order totals',
    steps: [{ agents: ['Calculation logic agent'], does: 'Works out every expected amount on its own, then compares.' }],
    ifNeeded: ['Database validation agent'],
  },
  {
    request: 'Retest the reported bugs',
    steps: [
      { agents: ['Retest validation agent'], does: 'Repeats each bug and the area around its fix.' },
      { agents: ['Evidence validation agent'], does: 'Checks that the screenshots prove the verdict.' },
      { agents: ['Bug reporting agent'], does: 'Updates each status, if I have authorised it.' },
      { agents: ['Evidence validation agent'], does: 'Checks the finished records and links.' },
    ],
    ifNeeded: [],
  },
  {
    request: 'Can this build be released?',
    steps: [
      { agents: ['Regression impact agent'], does: 'Maps what the changes could have broken.' },
      { agents: ['Test planning agent'], does: 'Turns that into a scope, in order of risk.' },
      { agents: ['QA lead agent'], does: 'Assigns the work.' },
      { agents: ['Retest validation agent'], does: 'Retests the fixed bugs before anything else.' },
      { agents: ['The testers the scope needs'], phases: ['Functional execution', 'Specialist testing'], does: 'Test the selected scope and prove what they find.' },
      { agents: ['QA lead agent'], does: 'Recommends ready, ready with risks or not ready.' },
      { agents: ['QA manager agent'], does: 'Assesses that against the quality gates.' },
    ],
    ifNeeded: [],
  },
];

export const aiPrinciples = [
  { name: 'No verdict without evidence', text: 'A pass, a bug or a release is confirmed only when the proof the quality gates ask for exists.' },
  { name: 'Only the agents a task needs', text: 'The coordinator chooses by risk and test method. Every other agent stays idle.' },
  { name: 'Every run is remembered', text: 'Results are saved per project, so the next run can retest old issues and skip duplicates.' },
];
