import type { Page } from '@playwright/test';
import { skillEvidence, skillGroups } from '../src/data/skills.ts';
import { expect, test } from './helpers.ts';

const section = (page: Page) => page.locator('#skills');
const works = (page: Page) => section(page).getByRole('group', { name: 'Highlight skills by project' }).getByRole('button');
const group = (page: Page, name: string) => section(page).getByRole('heading', { level: 3 }).getByRole('button', { name, exact: true });
const skills = (page: Page, name: string) => section(page).getByRole('toolbar', { name: `Skills in ${name}`, exact: true }).getByRole('button');
const readout = (page: Page) => section(page).locator('.sky-readout');

for (const width of [320, 390, 768, 1024, 1440]) {
  test(`every skill is readable without a choice, and no name touches another at ${width} px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    for (const { name, skills: names } of skillGroups) {
      await expect(skills(page, name)).toHaveText(names);
      for (const skill of await skills(page, name).all()) await expect(skill).toBeVisible();
    }
    const touching = await section(page).locator('.star button > span, h3 button').evaluateAll((all) => {
      const boxes = all.map((el) => {
        const range = document.createRange();
        range.selectNodeContents(el);
        const { left, right, top, bottom } = range.getBoundingClientRect();
        return { name: el.textContent, left, right, top: top + 3, bottom: bottom - 3 };
      });
      return boxes.flatMap((a, i) => boxes.slice(i + 1)
        .filter((b) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom).map((b) => `${a.name} and ${b.name}`));
    });
    expect(touching).toEqual([]);
  });
}

test('choosing a constellation lights it and the ones it is linked to by the same piece of work', async ({ page }) => {
  await page.goto('/');
  for (const { name, skills: own } of skillGroups) {
    await group(page, name).click();
    await expect(section(page).getByRole('button', { pressed: true })).toHaveText([name]);
    await expect(section(page).locator('[data-state="chosen"] h3')).toHaveText([name]);
    await expect(section(page).locator('li[data-marked]')).toHaveCount(0);

    const using = skillEvidence.filter((e) => e.skills.some((s) => own.includes(s)));
    const linked = skillGroups.filter((g) => g.name !== name && using.some((e) => e.skills.some((s) => g.skills.includes(s)))).map((g) => g.name);
    await expect(section(page).locator('[data-state="linked"] h3')).toHaveText(linked);
    for (const { label } of using) await expect(readout(page)).toContainText(label);
    for (const other of linked) await expect(readout(page)).toContainText(other);
  }
  await group(page, skillGroups.at(-1)!.name).click();
  await expect(section(page).getByRole('button', { pressed: true })).toHaveCount(0);
});

test('a skill shows the pieces of work that used it, by mouse, by keyboard and by choice', async ({ page }) => {
  await page.goto('/');
  for (const { name, skills: names } of skillGroups) {
    for (const [i, skill] of names.entries()) {
      const used = skillEvidence.filter((e) => e.skills.includes(skill)).map((e) => e.label);
      await skills(page, name).nth(i).hover();
      await expect(readout(page)).toContainText(skill);
      await expect(readout(page)).toContainText(used.length ? `Used in: ${used.join(', ')}` : `Part of: `);
      await expect(section(page).locator('[data-near]')).toHaveText(used);
    }
  }

  const [first] = skillGroups;
  await skills(page, first.name).first().focus();
  await expect(readout(page)).toContainText(first.skills[0]);
  await page.keyboard.press('ArrowRight');
  await expect(skills(page, first.name).nth(1)).toBeFocused();
  await expect(readout(page)).toContainText(first.skills[1]);
  await page.keyboard.press('End');
  await expect(skills(page, first.name).last()).toBeFocused();
  await page.keyboard.press('ArrowRight');
  await expect(skills(page, first.name).first()).toBeFocused();

  // A chosen skill keeps its answer, and shows the whole path of the work that used it.
  const { skills: path } = skillEvidence[0];
  await page.keyboard.press('Enter');
  await works(page).first().focus();
  await expect(readout(page)).toContainText(`${path[0]} Used in: ${skillEvidence[0].label}`);
  await expect(section(page).locator('li[data-marked]')).toHaveText(path);
});

test('the map says nothing about how good a skill is', async ({ page }) => {
  await page.goto('/');
  await expect(section(page).getByText(/%|\/ ?(5|10)\b|beginner|intermediate|advanced|expert|level/i)).toHaveCount(0);
  await expect(section(page).getByRole('progressbar').or(section(page).getByRole('meter'))).toHaveCount(0);
});

test.describe('with motion', () => {
  test.use({ reducedMotion: 'no-preference' });

  test('the map goes from one piece of work to the next, until the visitor chooses', async ({ page }) => {
    await page.clock.install();
    await page.goto('/');
    await section(page).locator('.sky').scrollIntoViewIfNeeded();
    const pressed = section(page).getByRole('button', { pressed: true });
    await expect(pressed).toHaveText([skillEvidence[0].label]);
    await expect(async () => {
      await page.clock.runFor(1000);
      await expect(pressed).toHaveText([skillEvidence[1].label], { timeout: 50 });
    }).toPass();

    await works(page).nth(3).click();
    await page.mouse.move(0, 0);
    await page.clock.runFor(30_000);
    await expect(pressed).toHaveText([skillEvidence[3].label]);
  });
});

test.describe('on a phone', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

  test('a tap on a skill answers on the same screen', async ({ page }) => {
    await page.goto('/');
    const { name, skills: names } = skillGroups[3];
    await skills(page, name).first().tap();
    await expect(readout(page)).toContainText(names[0]);
    await expect(readout(page)).toBeInViewport({ ratio: 0.98 });
  });
});

test.describe('on a tablet', () => {
  test.use({ viewport: { width: 1024, height: 1366 }, hasTouch: true, isMobile: true });

  test('the skills are lists with a full row for each, and a tap answers on the same screen', async ({ page }) => {
    await page.goto('/');
    const { name, skills: names } = skillGroups[3];
    for (const box of await page.locator('#skills .star button').evaluateAll((all) => all.map((el) => el.getBoundingClientRect().height))) expect(box).toBeGreaterThanOrEqual(43.5);
    await skills(page, name).first().tap();
    await expect(readout(page)).toContainText(names[0]);
    await expect(readout(page)).toBeInViewport({ ratio: 0.98 });
  });
});
