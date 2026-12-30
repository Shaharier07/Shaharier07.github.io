import { agentRequests, aiWorkflow } from '../src/data/ai.ts';
import { codeSamples } from '../src/data/automation.ts';
import { clientWork } from '../src/data/clients.ts';
import { education, publications } from '../src/data/education.ts';
import { projects } from '../src/data/projects.ts';
import { skillEvidence, skillGroups } from '../src/data/skills.ts';
import { expect, expectScrolledTo, mainMenu, test, textIsLight } from './helpers.ts';

test.beforeEach(async ({ page }) => {
  await page.goto('/');
});

test('choosing a testing request shows the agents that start, in order', async ({ page }) => {
  const picker = page.getByRole('group', { name: 'Choose a request' });
  const chain = page.getByTestId('agent-chain').getByRole('listitem');
  await expect(picker.getByRole('radio')).toHaveCount(agentRequests.length);
  await expect(picker.getByRole('radio', { checked: true })).toHaveCount(1);

  for (const { request, steps, ifNeeded } of agentRequests) {
    await picker.getByRole('radio', { name: request }).check();
    await expect(chain).toHaveCount(steps.length);
    for (const [i, step] of steps.entries()) {
      await expect(chain.nth(i)).toContainText(step.agents.join(' and '));
      await expect(chain.nth(i)).toContainText(step.does);
    }
    const optional = page.locator('#ai').getByText('Joins only if needed');
    await expect(optional).toHaveCount(ifNeeded.length ? 1 : 0);
  }
});

test('the request picker works with the arrow keys', async ({ page }) => {
  const radios = page.getByRole('group', { name: 'Choose a request' }).getByRole('radio');
  await radios.first().check();
  await page.keyboard.press('ArrowDown');
  await expect(radios.nth(1)).toBeChecked();
  await expect(page.getByTestId('agent-chain')).toContainText(agentRequests[1].steps[0].agents[0]);
});

test('AI workflow steps open one at a time and can be closed', async ({ page }) => {
  const button = (name: string) => page.locator('#ai').getByRole('button', { name });
  const first = aiWorkflow[0];
  for (const step of aiWorkflow) {
    if ((await button(step.name).getAttribute('aria-expanded')) === 'false') await button(step.name).click();
    await expect(page.locator('#ai').getByRole('button', { expanded: true })).toHaveCount(1);
    await expect(button(step.name)).toHaveAttribute('aria-expanded', 'true');
    await expect(page.getByText(step.text)).toBeVisible();
  }
  await expect(page.getByText(first.text)).toBeHidden();

  await button(first.name).press('Enter');
  await expect(page.getByText(first.text)).toBeVisible();
  await button(first.name).press('Enter');
  await expect(page.getByText(first.text)).toBeHidden();
  await expect(button(first.name)).toHaveAttribute('aria-expanded', 'false');
});

test('the client section follows the projects and leads to the customization work', async ({ page }) => {
  const section = page.locator('#clients');
  await expect(page.locator('#projects + #clients')).toHaveCount(1);
  await mainMenu(page).locator('a[href="/#clients"]').click();
  await expectScrolledTo(page, section);

  await expect(section.getByRole('heading', { level: 2 })).toHaveText(clientWork.title);
  await expect(section.getByText(clientWork.headline)).toBeVisible();
  await expect(section.getByRole('heading', { level: 3 })).toHaveCount(4);
  for (const { title, items } of clientWork.areas) {
    const area = section.getByRole('listitem').filter({ has: page.getByRole('heading', { name: title }) });
    await expect(area.getByRole('listitem')).toHaveCount(4);
    await expect(area.getByRole('listitem')).toHaveText([...items]);
  }

  await section.getByRole('link', { name: clientWork.evidence.link.label }).click();
  await expect(page).toHaveURL('/projects/client-customization');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Client Customization');
});

test('the education section lists each degree and publication, with a DOI link', async ({ page }) => {
  const section = page.locator('#education');
  for (const { degree, school, dates } of education) {
    const entry = section.getByRole('article').filter({ has: page.getByRole('heading', { name: degree }) });
    await expect(entry).toContainText(school);
    await expect(entry).toContainText(dates);
  }
  for (const { title, venue, year, doi } of publications) {
    const entry = section.getByRole('article').filter({ has: page.getByRole('heading', { name: title }) });
    await expect(entry).toContainText(venue);
    await expect(entry).toContainText(year);
    await expect(entry).toContainText(doi);
    await expect(entry.getByRole('link')).toHaveAttribute('href', `https://doi.org/${doi}`);
  }
});

test('the skills highlighter marks the skills of the chosen project', async ({ page }) => {
  const skills = page.locator('#skills');
  const marked = skills.locator('li[data-marked]');
  const known = skillGroups.flatMap((g) => g.skills);

  for (const { label, skills: used } of skillEvidence) {
    const button = skills.getByRole('button', { name: label });
    if ((await button.getAttribute('aria-pressed')) === 'false') await button.click();
    await expect(skills.getByRole('button', { pressed: true })).toHaveText([label]);
    // A skill may be printed in two groups, and both are marked.
    await expect(marked).toHaveText(known.filter((s) => used.includes(s)));
    expect(used.filter((s) => !known.includes(s)), 'skills missing from the lists').toEqual([]);
  }

  await skills.getByRole('button', { pressed: true }).click();
  await expect(marked).toHaveCount(0);
});

test('the checkout drawing changes language, direction, theme and size', async ({ page }) => {
  const card = page.getByRole('article').filter({ has: page.getByTestId('condition-screen') });
  await expect(card).toHaveCount(1);
  await expect(card).toContainText(projects.find((p) => p.illustration === 'conditions')!.title);
  const screen = card.getByTestId('condition-screen');
  const choose = (name: string) => card.getByRole('radio', { name, exact: true }).check();

  await choose('Arabic');
  await expect(screen).toHaveAttribute('dir', 'rtl');
  await expect(screen).toHaveAttribute('lang', 'ar');
  const arabic = await screen.innerText();
  await choose('English');
  await expect(screen).toHaveAttribute('dir', 'ltr');
  await expect(screen).not.toHaveText(arabic);
  await choose('Bangla');
  await expect(screen).toHaveAttribute('lang', 'bn');

  await choose('Light');
  await expect.poll(() => textIsLight(screen)).toBe(false);
  await choose('Dark');
  await expect.poll(() => textIsLight(screen)).toBe(true);

  const width = async () => (await screen.boundingBox())!.width;
  await choose('Phone');
  const phone = await width();
  await choose('Desktop');
  await expect.poll(width).toBeGreaterThan(phone);
});

test('the code tabs follow the arrow keys, and wrap around', async ({ page }) => {
  const tabs = page.getByRole('tablist', { name: 'Code from the framework' }).getByRole('tab');
  const panel = page.getByRole('tabpanel');
  await expect(tabs).toHaveCount(codeSamples.length);
  await tabs.first().click();

  const expectOpen = async (index: number) => {
    await expect(tabs.nth(index)).toBeFocused();
    await expect(tabs.nth(index)).toHaveAttribute('aria-selected', 'true');
    await expect(panel).toHaveAccessibleName(codeSamples[index].label);
    await expect(panel).toContainText(codeSamples[index].note);
    await expect(panel.getByRole('link')).toHaveAttribute('href', codeSamples[index].href);
  };
  for (let i = 1; i <= codeSamples.length; i++) {
    await page.keyboard.press('ArrowRight');
    await expectOpen(i % codeSamples.length);
  }
  await page.keyboard.press('ArrowLeft');
  await expectOpen(codeSamples.length - 1);
});
