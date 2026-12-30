export type AgentDetails = {
  /** What the agent is there for, in one sentence. */
  does: string;
  /** Its main activities. */
  tasks: [string, string, string];
  /** What the project gets out of it. */
  impact: string;
  /** What its report covers. Topics only: the site never shows made-up results. */
  reports: string[];
  /** Skills from its definition, without the ones that every agent shares. */
  skills: string[];
};

/**
 * The cards of the agent network. The roles, tasks and effects come from the agent files in
 * https://github.com/Shaharier07/QA-agent-skills. Names must match `agentPhases` in ai.ts.
 */
export const agentDetails: Record<string, AgentDetails> = {
  Coordinator: {
    does: 'Reads every testing request, splits it into tasks and starts only the agents it needs.',
    tasks: ['Chooses the agents by risk', 'Sets the order of the work', 'Keeps the history of every run'],
    impact: 'One entry point for the whole team, with no agent working without a reason.',
    reports: ['Agents started', 'Finished tasks', 'Open blockers'],
    skills: ['Machine load guard'],
  },

  'Project context analyzer': {
    does: 'Gets to know a project before any testing starts.',
    tasks: ['Maps modules, roles and workflows', 'Reads the documents and the code setup', 'Lists the testing material that exists'],
    impact: 'Testing starts from facts about the product, not from guesses.',
    reports: ['Modules and roles', 'Integrations', 'Open questions'],
    skills: ['Issue management'],
  },
  'Test architect': {
    does: 'Owns the technical approach to testing.',
    tasks: ['Chooses test levels and techniques', 'Selects tools the project really has', 'Decides how automation is built'],
    impact: 'Effort goes to the test levels that find problems earliest.',
    reports: ['Test levels', 'Techniques', 'Tools'],
    skills: ['Testing methodology'],
  },
  'QA manager agent': {
    does: 'Runs QA operations: the process, the resources and the quality gates.',
    tasks: ['Approves the plan and the strategy', 'Tracks progress, workload and blockers', 'Reviews risks and defects with the lead'],
    impact: 'Holds the release decision to the quality gates, so everyone sees the project’s true state.',
    reports: ['Overall QA operations', 'Release readiness', 'Quality metrics', 'Team workload', 'Project quality status'],
    skills: ['Regression testing'],
  },
  'QA lead agent': {
    does: 'Leads the testing: turns the plan into tasks, each with one owner.',
    tasks: ['Coordinates the testers and their order', 'Monitors progress, risks and defects', 'Sends back findings without evidence'],
    impact: 'Recommends ready, ready with risks or not ready, with reasons.',
    reports: ['Team coordination', 'Quality monitoring', 'Testing progress', 'Risks and defects', 'Execution quality'],
    skills: ['Page and action coverage', 'Regression testing', 'Test coverage analysis'],
  },

  'Test planning agent': {
    does: 'Turns what is known about the project into a test execution plan.',
    tasks: ['Sets the scope and the types of testing', 'Orders the scenarios by risk', 'Defines coverage goals and evidence'],
    impact: 'The riskiest workflows are tested first, and the limits of the testing are stated up front.',
    reports: ['Test scope', 'Coverage targets', 'Execution strategy', 'Order and dependencies', 'Testing limits'],
    skills: ['Testing methodology', 'Test coverage analysis'],
  },
  'QA test analyst': {
    does: 'Analyses requirements and writes the test cases.',
    tasks: ['Finds gaps and conflicts', 'Raises questions before coding ends', 'Writes positive, negative and boundary cases'],
    impact: 'Misunderstandings surface on paper, where they are cheap to fix.',
    reports: ['Requirement gaps', 'Test scenarios', 'Test cases'],
    skills: ['Functional testing', 'Calculation testing', 'Edge case discovery'],
  },
  'Test data agent': {
    does: 'Prepares the data that tests need, and cleans it up afterwards.',
    tasks: ['Creates valid and invalid data', 'Reserves records for each agent', 'Removes only what QA created'],
    impact: 'Agents can work side by side without spoiling each other’s data.',
    reports: ['Data sets', 'Reserved records', 'Clean-up'],
    skills: ['Functional testing', 'Edge case discovery'],
  },

  'Environment readiness agent': {
    does: 'Checks that testing can actually start.',
    tasks: ['Tries addresses and logins for each role', 'Checks browsers, tools and the API', 'Confirms data and settings'],
    impact: 'No hours lost on failures that come from the environment.',
    reports: ['Addresses and logins', 'Tools and browsers', 'Blockers'],
    skills: ['Machine load guard'],
  },

  'QA engineer': {
    does: 'Tests pages and features by hand, as a user would.',
    tasks: ['Runs the assigned test cases', 'Tries every action on a page', 'Checks forms with good and bad input'],
    impact: 'Everyday workflows are proven to work from start to finish.',
    reports: ['Executed cases', 'Functional defects', 'Evidence'],
    skills: ['Functional testing', 'Page and action coverage', 'UI and UX testing'],
  },
  'Exploratory testing agent': {
    does: 'Explores the application beyond the written test cases.',
    tasks: ['Finds every page and action it can reach', 'Follows unusual paths and roles', 'Notes features nobody documented'],
    impact: 'Finds the problems that no test case asked about.',
    reports: ['Explored pages', 'Undocumented features', 'New issues'],
    skills: ['Autonomous exploratory testing', 'Page and action coverage', 'Root cause analysis'],
  },
  'API testing agent': {
    does: 'Tests the APIs behind the screens.',
    tasks: ['Checks requests, responses and status codes', 'Tests access on every endpoint', 'Compares data across calls'],
    impact: 'Server faults are found before they reach a screen.',
    reports: ['Endpoints', 'Status codes', 'Schema errors'],
    skills: ['API and integration testing', 'Root cause analysis'],
  },
  'Calculation logic agent': {
    does: 'Works out every expected amount on its own, then compares.',
    tasks: ['Checks totals, tax, discounts and fees', 'Tests rounding and currencies', 'Tries the values at each limit'],
    impact: 'Customers and vendors see the right amounts.',
    reports: ['Expected amounts', 'Actual amounts', 'Differences'],
    skills: ['Calculation testing', 'Data integrity testing', 'API and integration testing'],
  },
  'React integration agent': {
    does: 'Checks that data stays the same between panels, roles and the API.',
    tasks: ['Follows a change from admin to customer', 'Looks for old or cached data', 'Checks the screen after each update'],
    impact: 'Everyone who works on an order sees the same order.',
    reports: ['Data flows', 'Stale data', 'Broken updates'],
    skills: ['Data integrity testing', 'API and integration testing', 'Root cause analysis'],
  },
  'Database validation agent': {
    does: 'Verifies stored data, with read-only access that was approved.',
    tasks: ['Confirms that actions were saved', 'Checks links between records', 'Looks for duplicates and half-saved data'],
    impact: 'A success message on screen means the data is really there.',
    reports: ['Saved records', 'Broken links', 'Duplicates'],
    skills: ['Data integrity testing', 'Root cause analysis'],
  },
  'Edge case agent': {
    does: 'Looks for the unusual situations that normal cases miss.',
    tasks: ['Tries extreme, empty and huge values', 'Submits twice, goes back, opens more tabs', 'Cuts the network in the middle'],
    impact: 'The product also holds up when people do the unexpected.',
    reports: ['Boundaries tried', 'Interrupted flows', 'Unexpected states'],
    skills: ['Edge case discovery', 'Functional testing'],
  },
  'SDET automation engineer': {
    does: 'Writes and repairs test automation, only when it is asked for.',
    tasks: ['Turns test cases into Playwright scripts', 'Runs the existing suites', 'Debugs and improves unstable tests'],
    impact: 'Repeated checks run by themselves, and people test what is new.',
    reports: ['Automated cases', 'Suite results', 'Unstable tests'],
    skills: ['Functional testing', 'API and integration testing', 'Regression testing'],
  },

  'Security testing agent': {
    does: 'Tests access and data protection, within an approved scope.',
    tasks: ['Tries pages and APIs with the wrong role', 'Checks sessions and logins', 'Looks for exposed private data'],
    impact: 'People can reach only what they are allowed to.',
    reports: ['Access rules', 'Sessions', 'Exposed data'],
    skills: ['Roles and permissions', 'API and integration testing', 'Root cause analysis'],
  },
  'Accessibility agent': {
    does: 'Checks that people with disabilities can use the product.',
    tasks: ['Works with the keyboard only', 'Checks names, labels and focus', 'Measures colour contrast against WCAG'],
    impact: 'More people can use the product without help.',
    reports: ['WCAG findings', 'Keyboard use', 'Contrast'],
    skills: ['Accessibility testing'],
  },
  'Cross-browser agent': {
    does: 'Tests the application in every browser it supports.',
    tasks: ['Compares layout and rendering', 'Checks forms and scripts in each browser', 'Reads the console for errors'],
    impact: 'The browser a customer uses makes no difference.',
    reports: ['Supported browsers', 'Rendering faults', 'Console errors'],
    skills: ['Cross browser testing', 'Machine load guard'],
  },
  'Responsive and theme agent': {
    does: 'Tests every page on each screen size and in each theme.',
    tasks: ['Looks for overflow and overlap', 'Checks menus and tables on phones', 'Compares the dark and light themes'],
    impact: 'The product looks finished on a phone as well as on a desktop.',
    reports: ['Screen sizes', 'Themes', 'Layout faults'],
    skills: ['Responsive testing', 'Theme testing', 'UI and UX testing'],
  },
  'RTL and localization agent': {
    does: 'Tests languages, including those written from right to left.',
    tasks: ['Checks mirrored layouts', 'Finds missing translations', 'Checks dates, numbers and currencies'],
    impact: 'Every language feels like the original one.',
    reports: ['Missing translations', 'Text direction', 'Formats'],
    skills: ['RTL and language testing', 'Page and action coverage'],
  },
  'Visual regression agent': {
    does: 'Compares the interface with an approved earlier version.',
    tasks: ['Finds shifted and missing parts', 'Compares sizes, themes and directions', 'Manages the approved pictures'],
    impact: 'A style change in one place breaks nothing elsewhere unseen.',
    reports: ['Baseline differences', 'Missing parts', 'Approved changes'],
    skills: ['Visual regression testing'],
  },
  'Performance agent': {
    does: 'Measures how fast pages and actions are.',
    tasks: ['Measures loading and Core Web Vitals', 'Times the API responses', 'Finds needless requests'],
    impact: 'Slow pages are found by measurement, before customers complain.',
    reports: ['Core Web Vitals', 'API response times', 'Needless requests'],
    skills: ['Performance testing', 'Root cause analysis', 'Machine load guard'],
  },

  'Evidence validation agent': {
    does: 'Audits the proof before a finding is recorded, and again after.',
    tasks: ['Checks that screenshots are real and relevant', 'Checks notes, names and folders', 'Rejects weak evidence'],
    impact: 'Developers can trust every report without asking for proof.',
    reports: ['Accepted evidence', 'Rejected evidence', 'Naming faults'],
    skills: ['Evidence naming', 'Screenshot annotation'],
  },
  'QA checker': {
    does: 'Verifies on its own that the reported results are true.',
    tasks: ['Repeats every failure', 'Repeats a sample of the passes', 'Looks for false alarms and missed bugs'],
    impact: 'A second pair of eyes stands behind each verdict.',
    reports: ['Confirmed verdicts', 'False alarms', 'Missed bugs'],
    skills: ['Root cause analysis'],
  },
  'Automation code review agent': {
    does: 'Reviews test code before anyone relies on its results.',
    tasks: ['Reads new and changed tests', 'Finds weak checks and fixed waits', 'Judges how easy it is to maintain'],
    impact: 'A green run means that something was really tested.',
    reports: ['Reviewed files', 'Weak checks', 'Changes needed'],
    skills: ['Functional testing', 'Root cause analysis'],
  },

  'Failure triage agent': {
    does: 'Finds out why something failed before it is called a bug.',
    tasks: ['Separates bugs from script and data faults', 'Looks for one cause behind many failures', 'Marks unstable results'],
    impact: 'Developers get real bugs, not noise.',
    reports: ['Proven causes', 'Application bugs', 'Environment faults'],
    skills: ['Root cause analysis', 'Machine load guard'],
  },
  'Bug reporting agent': {
    does: 'Writes confirmed findings into the issue list.',
    tasks: ['Removes duplicates first', 'Writes steps, expected and actual results', 'Sets severity and links the evidence'],
    impact: 'A developer can repeat the problem from the report alone.',
    reports: ['New issues', 'Duplicates', 'Severity and priority'],
    skills: ['Issue management', 'Screenshot annotation'],
  },

  'Regression impact agent': {
    does: 'Works out what a change could have broken, and what to test again.',
    tasks: ['Analyses the changed features and files', 'Finds the modules that depend on them', 'Orders the regression tests by risk'],
    impact: 'A targeted regression run instead of the full suite, with the risky areas first.',
    reports: ['Changed features', 'Affected modules', 'Impacted test cases', 'Risk of each area', 'Regression scope'],
    skills: ['Regression testing'],
  },
  'Retest validation agent': {
    does: 'Gives every fixed bug one clear verdict on the current build.',
    tasks: ['Repeats each bug with its original steps', 'Tests the area around each fix', 'Reports fixed, reopened or unresolved'],
    impact: 'No release goes out on the belief that a bug is fixed. It is proven.',
    reports: ['Fixed issues', 'Reopened issues', 'Unresolved issues', 'Nearby regressions', 'Retest evidence'],
    skills: ['Regression testing'],
  },

  'Coverage audit agent': {
    does: 'Answers what has been tested, and what has not.',
    tasks: ['Measures modules, roles, browsers and languages', 'Shows the numbers behind each percentage', 'Lists the missing scenarios'],
    impact: 'The gaps are known before the release decision, not after.',
    reports: ['Tested areas', 'Coverage gaps', 'Missing scenarios'],
    skills: ['Test coverage analysis', 'Page and action coverage'],
  },
  'QA reporting agent': {
    does: 'Brings the findings of all agents together in one report.',
    tasks: ['Merges findings and removes repeats', 'Sums up results for each module', 'Writes a handover for developers'],
    impact: 'One report that managers and developers can both act on.',
    reports: ['Results by module', 'Defect summary', 'Known limits'],
    skills: ['Issue management'],
  },
};
