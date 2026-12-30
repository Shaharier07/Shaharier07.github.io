import { agentCount, agentPhases } from './ai.ts';
import { apiRequests } from './apiRequests.ts';
import { automationSteps } from './automation.ts';
import { testingAreas } from './marketplace.ts';

export type ProjectStatus = 'Completed' | 'Ongoing' | 'Planned';

export type ProjectStage = { name: string; text: string; scope?: string[] };

export type Project = {
  /** Used in the page address: /projects/<slug> */
  slug: string;
  title: string;
  /** 'Completed', 'Ongoing' or 'Planned'. While both this and `period` are missing, the site shows a marked placeholder. */
  status: ProjectStatus | null;
  /** When and where you worked on it, for company products. Shown beside the status. */
  period?: string;
  summary: string;
  role: string;
  /** Heading above the scope list. Defaults to 'Testing scope'. */
  scopeTitle?: string;
  scope: string[];
  technologies: string[];
  /** Repositories and product pages. With `button`, a link stands out as a button beside "Project details". */
  links: { label: string; href: string; button?: boolean }[];
  /** Put images in public/images. The first one replaces the built-in illustration on the card. */
  screenshots: { src: string; alt: string }[];
  /** The animated drawing of the project, one of the names in src/components/projects/scenes.ts. With null, the project shows its text only. */
  illustration: 'marketplace' | 'agents' | 'layers' | 'customization' | 'pos' | 'requests' | null;
  /** The parts of the drawing, in the order of its story. A visitor can choose one, which also lights the `scope` items that belong to it. The marketplace has its own in marketplace.ts. */
  stages?: ProjectStage[];
  /** Extra sections for the project page. */
  details: { title: string; text?: string; items?: string[]; drawing?: 'conditions' }[];
};

/** Skills in the QA-agent-skills repository. */
export const skillCount = 26;

const phaseScope: Record<string, string[]> = {
  Strategy: ['AI QA Agents', 'Reusable QA Skills'],
  'Functional execution': ['AI-Assisted Testing', 'MCP Integration'],
  'Specialist testing': ['AI-Assisted Testing', 'MCP Integration'],
  'Evidence validation': ['Screenshot Annotation'],
  'Defect triage': ['Issue Analysis'],
  'Regression and retesting': ['Persistent Testing History'],
};
const runStage = {
  name: 'Test run',
  text: 'One command runs the regression across web, mobile and API.',
  scope: ['Regression Automation'],
};
const stepScope = [['Automation Architecture'], ['Automation Architecture'], ['Reusable Test Scripts'], ['Reusable Test Scripts'], ['Test Reporting']];
const frameworkSteps = automationSteps.map((s, i) => ({ ...s, scope: stepScope[i] }));
const methodText: Record<string, string> = {
  POST: 'Creates a new record.',
  GET: 'Reads what is stored and changes nothing.',
  PUT: 'Replaces the whole record.',
  PATCH: 'Changes only a part of the record.',
  DELETE: 'Removes the record.',
};

export const projects: Project[] = [
  {
    slug: 'ai-powered-qa-ecosystem',
    title: 'AI-Powered QA Ecosystem',
    status: 'Ongoing',
    summary:
      'A QA team made of AI agents for Claude Code. One coordinator picks the agents a task needs, from requirement analysis to the final report.',
    role: 'System design and development',
    scopeTitle: 'System scope',
    scope: [
      'AI QA Agents', 'Reusable QA Skills', 'MCP Integration', 'Persistent Testing History', 'Issue Analysis',
      'Screenshot Annotation', 'AI-Assisted Testing',
    ],
    technologies: ['Claude Code', 'Python', 'Markdown'],
    links: [{ label: 'QA-agent-skills', href: 'https://github.com/Shaharier07/QA-agent-skills' }],
    screenshots: [],
    illustration: 'agents',
    stages: agentPhases.map((p) => ({ name: p.name, text: p.agents.join(', '), scope: phaseScope[p.name] ?? ['AI QA Agents'] })),
    details: [
      {
        title: 'What is in the repository',
        items: [
          `${agentCount} agents: one coordinator and ${agentCount - 1} specialists, grouped by testing phase`,
          `${skillCount} reusable skills, many shared between agents`,
          'Quality gates that decide when a bug, a pass or a release counts as confirmed',
          'Agents that use the MCP tools connected to the session, such as a browser',
          'A validator that checks the agents and skills fit together',
        ],
      },
      {
        title: 'How issues stay clean',
        text: 'Each finding is checked against known issues first. A duplicate gets no new record, and a confirmed issue gets an original screenshot plus an annotated copy.',
      },
      {
        title: 'Planned',
        items: [
          'Test case generation from Figma designs, screenshots and a base URL',
          'A test case management application with a standard Excel export',
        ],
      },
    ],
  },
  {
    slug: '6ammart',
    title: '6amMart, Multi-Vendor Marketplace',
    status: null,
    period: '6amTech, from Sep 2022',
    summary:
      'A multi-vendor eBusiness solution that supports many kinds of business and their delivery services from one platform.',
    role: 'Quality assurance and testing',
    scope: testingAreas.map((a) => a.name),
    technologies: ['Laravel', 'Flutter'],
    links: [
      { label: 'Explore Admin Panel', href: 'https://6ammart-admin.6amtech.com/login/admin', button: true },
      { label: 'Product page', href: 'https://6ammart.app/' },
    ],
    screenshots: [],
    illustration: 'marketplace',
    details: [
      {
        title: 'My work on it',
        text: 'I first tested the admin panel, store panel and mobile apps as a Jr. SQA Engineer. As an SQA Engineer I went on to check customized versions built for clients.',
      },
    ],
  },
  {
    slug: 'playwright-automation-framework',
    title: 'Playwright Automation Framework',
    status: 'Ongoing',
    summary:
      'A BDD framework that runs web, mobile and API tests from one project. The framework is public on GitHub; application test scenarios are not published yet.',
    role: 'Framework design and development',
    scopeTitle: 'Framework scope',
    scope: ['Automation Architecture', 'Reusable Test Scripts', 'Regression Automation', 'Test Reporting'],
    technologies: ['Playwright', 'TypeScript', 'Cucumber', 'Appium', 'Karate', 'Allure'],
    links: [{ label: 'Automation-Framework', href: 'https://github.com/Shaharier07/Automation-Framework' }],
    screenshots: [],
    illustration: 'layers',
    stages: [...frameworkSteps.slice(0, -1), runStage, ...frameworkSteps.slice(-1)],
    details: [
      {
        title: 'What is in the repository',
        items: [
          'Base classes for web page objects and mobile screens',
          'Cucumber setup for feature files and step definitions',
          'Web runs in Chromium, Firefox and WebKit, with or without a visible browser',
          'One command that runs regression across web, mobile and API',
          'Allure and HTML reports, plus a command that writes results to a copy of the original Excel file',
          'Annotated screenshots captured when a step fails',
        ],
      },
      {
        title: 'Not published yet',
        text: 'The folders for feature files and step definitions are ready but empty in the public repository. Application scenarios have not been published.',
      },
    ],
  },
  {
    slug: 'client-customization',
    title: 'Client Customization: 6amMart, Demandium and 6Valley',
    status: null,
    period: '6amTech, from Nov 2023',
    summary:
      'Customized versions of 6amTech products, checked against what each client asked for before delivery.',
    role: 'Quality assurance and client communication',
    scope: ['Client Requirement Review', 'Custom Feature Validation', 'Integration Testing', 'Cross-platform Testing'],
    technologies: [],
    links: [
      { label: 'Demandium', href: 'https://demandium.app/' },
      { label: '6Valley', href: 'https://6valley.app/' },
    ],
    screenshots: [],
    illustration: 'customization',
    stages: [
      { name: 'Requirement', text: 'What the client asks for is reviewed first.', scope: ['Client Requirement Review'] },
      { name: 'Custom feature', text: 'The new part is checked against what the client asked for.', scope: ['Custom Feature Validation'] },
      { name: 'Integration', text: 'It also has to work with everything around it, on every platform.', scope: ['Integration Testing', 'Cross-platform Testing'] },
      { name: 'Client feedback', text: 'Issues go round again with the client until the product meets the quality standards.', scope: ['Custom Feature Validation', 'Integration Testing'] },
      { name: 'Delivery', text: 'Only then is the customized product delivered.' },
    ],
    details: [
      {
        title: 'My work on it',
        items: [
          'Make sure customized solutions meet client-specific requirements and business goals',
          'Work with the Customization Services team and meet clients regularly to align features with their needs',
          'Validate customized features and integrations across platforms',
          'Resolve issues with clients until the final product meets quality standards',
        ],
      },
      { title: 'Confidentiality', text: 'Client names and custom features are not described here.' },
    ],
  },
  {
    slug: '6pos',
    title: '6POS, Point of Sale System',
    status: null,
    period: '6amTech, Jun 2022 to Aug 2022',
    summary: 'A complete point of sale system, and the first product I worked on at 6amTech.',
    role: 'Quality assurance and testing',
    scope: ['Admin Panel Testing', 'Mobile App Testing'],
    technologies: ['Laravel', 'Flutter'],
    links: [{ label: 'Product page', href: 'https://6amtech.com/6pos/' }],
    screenshots: [],
    illustration: 'pos',
    stages: [
      { name: 'Scan', text: 'An item is scanned and joins the sale.' },
      { name: 'Pay', text: 'The customer pays the total.' },
      { name: 'Receipt', text: 'The till prints the receipt.' },
      { name: 'Stock', text: 'The item leaves the stock. Admin panel and mobile app should say the same.', scope: ['Admin Panel Testing', 'Mobile App Testing'] },
    ],
    details: [
      { title: 'My work on it', text: 'I tested the admin panel and the mobile app during my three months as a Trainee SQA Engineer.' },
    ],
  },
  {
    slug: 'api-testing-projects',
    title: 'API Testing Projects',
    status: 'Completed',
    summary:
      'Two public Postman collections that create, read, update and delete records through REST APIs, with the HTML reports from their Newman runs.',
    role: 'API testing',
    scope: ['REST API Testing', 'Request and Response Validation', 'Positive and Negative Scenarios'],
    technologies: ['Postman', 'Newman'],
    links: [
      { label: 'Booking API', href: 'https://github.com/Shaharier07/Api-testing-booking-' },
      { label: 'Student Details API', href: 'https://github.com/Shaharier07/Api-testing-Student-details' },
    ],
    screenshots: [],
    illustration: 'requests',
    stages: apiRequests.map((r) => ({
      name: r.name,
      text: r.name === 'Authentication' ? 'Proves who is asking before a record can be changed.'
        : r.name === 'Create booking' ? `${methodText.POST} The test checks the status code and the returned name.`
          : methodText[r.method],
      scope: r.name === 'Create booking' ? ['REST API Testing', 'Request and Response Validation'] : ['REST API Testing'],
    })),
    details: [
      {
        title: 'Booking API',
        text: 'Six requests cover the life of a booking: authentication, create, read, full update, partial update and delete. The create request checks the status code and the returned name.',
      },
      {
        title: 'Student Details API',
        text: 'Four requests create a student, read the list, update a record and read one student back.',
      },
      { title: 'Reports', text: 'Both repositories include the Postman environment and the HTML reports from their Newman runs.' },
    ],
  },
  {
    slug: 'stackfood',
    title: 'StackFood, Food Delivery System',
    status: null,
    period: '6amTech, from Sep 2022',
    summary:
      'A food delivery solution that connects restaurants and customers with real-time tracking. I tested its panels, React website and mobile apps in light and dark mode, in several languages and in both reading directions.',
    role: 'Quality assurance and testing',
    scope: [
      'Admin Panel Testing', 'Restaurant Panel Testing', 'Mobile App Testing', 'Settings Synchronization',
      'React UI Validation', 'Functional Testing', 'Responsive Testing', 'RTL Testing', 'Dark Mode',
      'Multi-language Testing',
    ],
    technologies: ['Laravel', 'Flutter', 'React'],
    links: [{ label: 'Product page', href: 'https://stackfood.app/' }],
    screenshots: [],
    illustration: null,
    details: [
      {
        title: 'Why the panels are tested together',
        text: 'A setting changed in the admin panel has to take effect in the restaurant panel, on the website and in the apps. Settings synchronization checks that all of them agree.',
      },
      {
        title: 'Why one screen is tested many times',
        text: 'A layout that works in English and light mode can still break in Arabic, in dark mode or on a phone. Each combination is a separate condition to test.',
        drawing: 'conditions',
      },
    ],
  },
];
