export const automationSkills = [
  'Playwright', 'TypeScript', 'BDD', 'Cucumber', 'Page Object Model', 'Reusable Automation Architecture',
  'Automated Regression Testing', 'Test Reporting',
];

export const frameworkLayers = [
  { layer: 'Web', tool: 'Playwright', runs: 'Chromium, Firefox, WebKit' },
  { layer: 'Mobile', tool: 'Appium', runs: 'Android, iOS' },
  { layer: 'API', tool: 'Karate', runs: 'REST services' },
  { layer: 'Scenarios', tool: 'Cucumber', runs: 'Given, When, Then' },
  { layer: 'Reports', tool: 'Allure', runs: 'HTML, plus an Excel copy' },
];

export const automationSteps = [
  { name: 'Test case', text: 'The original file stays untouched, and its ID follows the test to the report.' },
  { name: 'Feature file', text: 'The case becomes a Given, When, Then scenario the whole team can read.' },
  { name: 'Step definition', text: 'Each step is a thin call to a page object, with no locators in it.' },
  { name: 'Page object', text: 'Locators live in one class per page, so a UI change means one edit.' },
  { name: 'Report', text: 'Allure shows the result, and a failure carries an annotated screenshot.' },
];

const repo = 'https://github.com/Shaharier07/Automation-Framework/blob/main/automation';

/** Excerpts copied from the public repository. */
export const codeSamples = [
  {
    id: 'page-object',
    label: 'Page object',
    file: 'pages/web/BasePage.ts',
    href: `${repo}/pages/web/BasePage.ts`,
    note: 'Page classes extend this one. It remembers each element it touches, so a failure screenshot can point at it.',
    code: `export abstract class BasePage {
  constructor(protected readonly page: Page) {}

  /** Navigate to a path relative to BASE_URL, or an absolute URL. */
  async open(urlOrPath = '/'): Promise<void> {
    await this.page.goto(urlOrPath, { waitUntil: 'domcontentloaded' });
  }

  async click(target: Target): Promise<void> {
    await this.el(target).click();
  }

  async fill(target: Target, value: string | number): Promise<void> {
    await this.el(target).fill(String(value));
  }`,
  },
  {
    id: 'evidence',
    label: 'Failure evidence',
    file: 'support/hooks.ts',
    href: `${repo}/support/hooks.ts`,
    note: 'Evidence is captured right after the failing step, before the browser closes. A blocked test is not reported as a failed one.',
    code: `try {
  await captureEvidence(this, {
    status: blocked ? 'BLOCKED' : 'FAIL',
    stepNumber: this.stepNumber,
    stepName: pickleStep.text,
    actual: this.actualText ?? message.trim().slice(0, 300),
  });
} catch (e) {
  logger.error(\`Evidence capture failed: \${(e as Error).message}\`);
}`,
  },
  {
    id: 'api-auth',
    label: 'API authentication',
    file: 'api/features/common/auth.feature',
    href: `${repo}/api/features/common/auth.feature`,
    note: 'One reusable feature builds the headers for bearer, basic, API key and OAuth2, so API tests never repeat it.',
    code: `Scenario: Resolve auth headers
  * def type = auth.type
  * def authHeaders = {}

  # --- Bearer token ---
  * if (type == 'bearer') require('token')
  * if (type == 'bearer') authHeaders = { Authorization: '#("Bearer " + auth.token)' }

  # --- API key ---
  * if (type == 'apikey') require('apiKey')
  * if (type == 'apikey') authHeaders[auth.apiKeyHeader] = auth.apiKey`,
  },
];

/**
 * How the excerpts belong to the five steps. `parts` are the pieces of the file beside the code, each with the words of the
 * excerpt it is joined to: the file leads into the code (`into: 'code'`) or the code into the file.
 */
export const stepCode: { sample: string; into: 'code' | 'file'; file: string; parts: { name: string; word: string }[] }[] = [
  { sample: 'api-auth', into: 'code', file: 'Test case', parts: [{ name: 'Title', word: 'Scenario:' }, { name: 'Steps', word: '* def type' }] },
  { sample: 'api-auth', into: 'file', file: 'API tests', parts: [{ name: 'Bearer token', word: 'Authorization' }, { name: 'API key', word: 'auth.apiKeyHeader' }] },
  { sample: 'page-object', into: 'code', file: 'Step definition', parts: [{ name: 'Open', word: 'open' }, { name: 'Click', word: 'click' }, { name: 'Fill', word: 'fill' }] },
  { sample: 'page-object', into: 'file', file: 'Failure screenshot', parts: [{ name: 'The element', word: 'this.el(target)' }] },
  {
    sample: 'evidence',
    into: 'file',
    file: 'Report',
    parts: [
      { name: 'Annotated screenshot', word: 'captureEvidence' }, { name: 'Result', word: 'status' },
      { name: 'Failed step', word: 'stepName' }, { name: 'What happened', word: 'actual' },
    ],
  },
];

/** At which of the five steps each item of `automationSkills` is at work. */
export const skillSteps: Record<string, number[]> = {
  Playwright: [2, 3],
  TypeScript: [2, 3],
  BDD: [0, 1],
  Cucumber: [1, 2],
  'Page Object Model': [3],
  'Reusable Automation Architecture': [2, 3],
  'Automated Regression Testing': [0, 4],
  'Test Reporting': [4],
};
