import type { Page } from '@playwright/test';
import { clientWork } from '../src/data/clients.ts';
import { education, publications } from '../src/data/education.ts';
import { site } from '../src/data/site.ts';
import { expect, test } from './helpers.ts';

const stages = clientWork.areas.flatMap((area) => area.stages.map((stage) => ({ ...stage, area: area.title })));
const station = (page: Page, name: string) => page.locator('#clients').getByRole('button', { name });
const litArea = (page: Page) => page.locator('#clients .crossing-area[data-lit]');
const litTexts = (page: Page) => page.locator('#clients .crossing-stop[data-on]').getByRole('listitem');

test('every text of the client work belongs to exactly one stop of the bridge', () => {
  for (const { title, items, stages: stops } of clientWork.areas) {
    expect(stops.reduce((sum, stop) => sum + stop.items, 0), title).toBe(items.length);
  }
  expect(stages[clientWork.feedback.from].name).toMatch(/feedback/i);
  expect(clientWork.feedback.to).toBeLessThan(clientWork.feedback.from);
});

test('choosing a stop of the bridge brings the requirement there and lights its texts', async ({ page }) => {
  await page.goto('/#clients');
  const way = page.locator('.crossing-way');
  let before = -1;
  for (const { name, area, items } of stages) {
    await station(page, name).click();
    await expect(page.locator('#clients').getByRole('button', { pressed: true })).toHaveText([name]);
    await expect(litArea(page)).toHaveCount(1);
    await expect(litArea(page).getByRole('heading')).toHaveText(area);
    await expect(litTexts(page)).toHaveCount(items);
    const at = (await way.boundingBox())!.x;
    if (before >= 0) expect(at).toBeGreaterThan(before);
    before = at;
  }
});

test('the bridge works with the keyboard', async ({ page, browserName }) => {
  await page.goto('/#clients');
  await station(page, stages[0].name).focus();
  for (const { name } of stages.slice(1)) {
    // Safari only goes from button to button with the Option key, unless its settings say otherwise.
    await page.keyboard.press(browserName === 'webkit' ? 'Alt+Tab' : 'Tab');
    await expect(station(page, name)).toBeFocused();
    await expect(station(page, name)).toHaveAttribute('aria-pressed', 'true');
  }
});

test('the mouse looks ahead on the bridge, and the chosen stop stays', async ({ page }) => {
  await page.goto('/#clients');
  await station(page, stages[1].name).click();
  await page.getByText(clientWork.areas[3].items[0]).hover();
  await expect(litArea(page).getByRole('heading')).toHaveText(clientWork.areas[3].title);
  await page.mouse.move(700, 100);
  await expect(litArea(page).getByRole('heading')).toHaveText(clientWork.areas[1].title);
});

test.describe('with motion', () => {
  test.use({ reducedMotion: 'no-preference' });

  test('the requirement crosses the bridge by itself until a visitor chooses a stop', async ({ page }) => {
    await page.goto('/');
    await page.locator('.crossing-bridge').evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
    await expect(station(page, stages[1].name)).toHaveAttribute('aria-pressed', 'true', { timeout: 8000 });
    await station(page, stages[4].name).click();
    await page.waitForTimeout(4000);
    await expect(station(page, stages[4].name)).toHaveAttribute('aria-pressed', 'true');
  });
});

test.describe('on a phone', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

  test('the requirement crosses the bridge while the visitor scrolls', async ({ page }) => {
    await page.goto('/');
    for (const { name, area } of stages) {
      await station(page, name).evaluate((el) => scrollTo({ top: el.getBoundingClientRect().top + scrollY - innerHeight * 0.44, behavior: 'instant' }));
      await expect(station(page, name)).toHaveAttribute('aria-pressed', 'true');
      await expect(litArea(page).getByRole('heading')).toHaveText(area);
    }
  });

  test('a tap on a stop lights its texts', async ({ page }) => {
    await page.goto('/');
    await station(page, stages[2].name).scrollIntoViewIfNeeded();
    // Scrolling also lights a stop. The tap has to come after that, as it does with a finger.
    await page.waitForTimeout(150);
    await station(page, stages[2].name).tap();
    await expect(litTexts(page)).toHaveCount(stages[2].items);
  });

  test('a tap on a way to reach me lights its line', async ({ page }) => {
    await page.goto('/#contact');
    await page.locator('#contact').getByText(site.location).tap();
    await expect(page.locator('.reach-way[data-lit]')).toHaveText([/Location/]);
  });
});

test('the years of the education drawing come from the texts', async ({ page }) => {
  await page.goto('/');
  const years = page.locator('.study-path:not([data-part]) > span');
  await expect(years).toHaveText([...education[0].dates.match(/\d{4}/g)!, publications[0].year]);
});

test('a DOI only breaks after its slash on the smallest phone', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto('/');
  for (const { doi } of publications) {
    const lines = await page.locator('#education').getByText(doi).evaluate((el) => {
      const range = document.createRange();
      range.selectNodeContents(el);
      // The place where the DOI may break has a box without a width.
      return new Set([...range.getClientRects()].filter((r) => r.width > 0).map((r) => Math.round(r.top))).size;
    });
    expect(lines).toBeLessThanOrEqual(2);
  }
});

test('pointing at a way to reach me, or reaching it with the keyboard, lights its line', async ({ page }) => {
  await page.goto('/#contact');
  const contact = page.locator('#contact');
  const lit = contact.locator('.reach-way[data-lit]');
  await contact.getByRole('link', { name: site.phone! }).hover();
  await expect(lit).toHaveText([/Phone/]);
  await expect(contact.locator('.reach-lines:visible .flow[data-active="true"]')).toHaveCount(1);
  await page.mouse.move(5, 5);
  await expect(lit).toHaveCount(0);
  await contact.getByRole('link', { name: 'GitHub' }).focus();
  await expect(lit).toHaveText([/GitHub/]);
});

test('the connection closes field by field, and opens again when a field is no longer complete', async ({ page }) => {
  await page.goto('/#contact');
  const form = page.getByRole('form', { name: 'Contact form' });
  const done = form.locator('.link-field[data-done]');
  const ring = form.locator('.link-hub circle[data-on]');
  await expect(done).toHaveCount(0);
  for (const [i, [label, text]] of [['Name', 'Test Visitor'], ['Your email', 'visitor@example.com'], ['Message', 'A message that is long enough.']].entries()) {
    await form.getByLabel(label, { exact: true }).fill(text);
    await expect(done).toHaveCount(i + 1);
    await expect(ring).toHaveCount(i + 1);
  }
  await expect(form.locator('.link-hub')).toHaveAttribute('data-complete');
  await form.getByLabel('Your email', { exact: true }).fill('visitor@example');
  await expect(done).toHaveCount(2);
  await expect(form.locator('.link-hub')).not.toHaveAttribute('data-complete');
});
