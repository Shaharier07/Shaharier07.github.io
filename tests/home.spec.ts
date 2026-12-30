import { agentRequests, aiWorkflow } from '../src/data/ai.ts';
import { codeSamples } from '../src/data/automation.ts';
import { clientWork } from '../src/data/clients.ts';
import { education, publications } from '../src/data/education.ts';
import { skillEvidence, skillGroups } from '../src/data/skills.ts';
import { expect, expectScrolledTo, mainMenu, test } from './helpers.ts';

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
  // In Safari a click does not move the focus to a radio button.
  await radios.first().focus();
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

test('the AI workflow follows the arrow keys, and wraps around', async ({ page }) => {
  const nodes = page.locator('#ai').getByRole('button', { name: new RegExp(aiWorkflow.map((s) => s.name).join('|')) });
  await expect(nodes).toHaveCount(aiWorkflow.length);
  await nodes.first().focus();
  const expectOpen = async (index: number) => {
    await expect(nodes.nth(index)).toBeFocused();
    await expect(nodes.nth(index)).toHaveAttribute('aria-expanded', 'true');
    await expect(page.getByText(aiWorkflow[index].text)).toBeVisible();
  };
  await page.keyboard.press('ArrowLeft');
  await expectOpen(aiWorkflow.length - 1);
  await page.keyboard.press('ArrowRight');
  await expectOpen(0);
  await page.keyboard.press('ArrowDown');
  await expectOpen(1);
  await page.keyboard.press('End');
  await expectOpen(aiWorkflow.length - 1);
  await page.keyboard.press('Home');
  await expectOpen(0);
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

test.describe('on a phone', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

  test('the code tabs stay on one row, and the chosen one moves fully into view', async ({ page }) => {
    const list = page.getByRole('tablist', { name: 'Code from the framework' });
    const tabs = list.getByRole('tab');
    await expect(list).toHaveAttribute('data-more-right');
    const tops = await tabs.evaluateAll((all) => all.map((tab) => tab.getBoundingClientRect().top));
    expect(new Set(tops).size).toBe(1);

    await tabs.last().tap();
    await expect(tabs.last()).toBeInViewport({ ratio: 1 });
    await expect(list).toHaveAttribute('data-more-left');
    await expect(list).not.toHaveAttribute('data-more-right');
  });

  test('a code sample shows on which side it hides more, and starts at its first column', async ({ page }) => {
    const code = page.getByRole('tabpanel').locator('pre');
    await expect(code).toHaveAttribute('data-more-right');
    await expect(code).not.toHaveAttribute('data-more-left');
    await code.evaluate((el) => (el.scrollLeft = el.scrollWidth));
    await expect(code).toHaveAttribute('data-more-left');
    await expect(code).not.toHaveAttribute('data-more-right');

    await page.getByRole('tab', { selected: false }).first().tap();
    await expect(code).not.toHaveAttribute('data-more-left');
    await expect(code).toHaveJSProperty('scrollLeft', 0);
  });

  test('a tap lights one area of the client work at a time', async ({ page }) => {
    const areas = page.locator('#clients .crossing-area');
    const lit = page.locator('#clients .crossing-area[data-lit]');
    await expect(lit).toHaveCount(0);
    for (const { title } of [clientWork.areas[1], clientWork.areas[2]]) {
      const heading = areas.getByRole('heading', { name: title });
      await heading.scrollIntoViewIfNeeded();
      // Scrolling also lights an area. The tap has to come after that, as it does with a finger.
      await page.waitForTimeout(150);
      await heading.tap();
      await expect(lit).toHaveCount(1);
      await expect(lit).toContainText(title);
    }
  });

  test('switches, tabs and buttons in the sections are at least 44 px high', async ({ page }) => {
    const small = await page.locator('main').getByRole('radio').or(page.locator('main').getByRole('tab')).or(page.locator('main').getByRole('button'))
      // A radio button is as large as the label around it.
      .evaluateAll((all) => all.filter((el) => (el.closest('label') ?? el).getBoundingClientRect().height < 44).map((el) => el.outerHTML.slice(0, 120)));
    expect(small).toEqual([]);
  });
});
