export const skillGroups = [
  {
    name: 'AI-driven testing',
    skills: [
      'AI-Assisted Testing', 'AI QA Agents', 'AI-Based Test Analysis', 'AI-Assisted Test Case Generation',
      'MCP Integration', 'Reusable Testing Skills', 'Persistent Testing History',
    ],
  },
  {
    name: 'Manual testing',
    skills: [
      'Functional Testing', 'Regression Testing', 'Smoke Testing', 'Sanity Testing', 'Exploratory Testing', 'Retesting',
      'End-to-End Testing', 'UI/UX Testing', 'Responsive Testing', 'Cross-browser Testing', 'Test Case Design',
      'Bug Reporting',
    ],
  },
  {
    name: 'Automation testing',
    skills: [
      'Playwright', 'TypeScript', 'Node.js', 'Cucumber', 'BDD', 'Page Object Model',
      'Automated Regression Testing',
    ],
  },
  {
    name: 'API testing',
    skills: [
      'Postman', 'REST API Testing', 'Request and Response Validation', 'JSON Validation',
      'Positive and Negative Testing',
    ],
  },
  { name: 'Development and version control', skills: ['Git', 'GitHub', 'VS Code', 'Node.js', 'TypeScript'] },
  {
    name: 'SQA management',
    skills: [
      'Test Planning', 'Test Strategy', 'Test Estimation', 'Test Case Review', 'Defect Lifecycle Management',
      'SQA Reporting', 'Risk-Based Testing', 'Release Validation',
    ],
  },
];

/** Which skills each piece of work shows. Names must match the lists above exactly. */
export const skillEvidence = [
  {
    id: 'ai',
    label: 'AI QA ecosystem',
    skills: [
      'AI-Assisted Testing', 'AI QA Agents', 'AI-Based Test Analysis', 'AI-Assisted Test Case Generation',
      'MCP Integration', 'Reusable Testing Skills', 'Persistent Testing History', 'Retesting',
    ],
  },
  { id: 'food', label: 'StackFood testing', skills: ['Functional Testing', 'UI/UX Testing', 'Responsive Testing'] },
  {
    id: 'framework',
    label: 'Automation framework',
    skills: ['Playwright', 'TypeScript', 'Node.js', 'Cucumber', 'BDD', 'Page Object Model', 'Automated Regression Testing'],
  },
  {
    id: 'api',
    label: 'API testing projects',
    skills: [
      'Postman', 'REST API Testing', 'Request and Response Validation', 'JSON Validation',
    ],
  },
  {
    id: 'manual',
    label: 'Foodpanda and Jadroo test suites',
    skills: ['Test Case Design', 'Test Planning', 'SQA Reporting'],
  },
];
