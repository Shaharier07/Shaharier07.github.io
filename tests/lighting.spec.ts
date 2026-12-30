import type { Page } from '@playwright/test';
import { expect, pages, test } from './helpers.ts';

const mood = (page: Page) => page.locator('.ambient').getAttribute('data-mood');
const jumpTo = (page: Page, id: string) =>
  page.evaluate((i) => document.getElementById(i)!.scrollIntoView({ block: 'start', behavior: 'instant' }), id);
/** Where each far light is and how strong it is. */
const lights = (page: Page) =>
  page.locator('.ambient-light').evaluateAll((all) =>
    all.map((el) => `${getComputedStyle(el).opacity} ${getComputedStyle(el).transform} ${getComputedStyle(el).translate}`));
const spot = (page: Page) =>
  page.locator('.spotlight').evaluate((el) => {
    const { x, y } = el.getBoundingClientRect();
    return { x, y, light: Number(getComputedStyle(el).opacity) };
  });

test('every page is lit, without a mouse', async ({ page }) => {
  for (const path of pages) {
    await page.goto(path);
    await expect(page.locator('.ambient-light')).toHaveCount(3);
    for (const light of await lights(page)) expect(parseFloat(light), path).toBeGreaterThan(0.3);
  }
});

test.describe('with a mouse', () => {
  test.use({ reducedMotion: 'no-preference' });

  test('a soft light follows it and goes out when it leaves', async ({ page }) => {
    await page.goto('/');
    expect((await spot(page)).light).toBe(0);
    await page.mouse.move(300, 300);
    await page.mouse.move(500, 420);
    await expect.poll(async () => (await spot(page)).light).toBeGreaterThan(0.6);
    await expect.poll(async () => Math.abs((await spot(page)).x - 500) + Math.abs((await spot(page)).y - 420)).toBeLessThan(2);
    await page.evaluate(() => document.documentElement.dispatchEvent(new PointerEvent('pointerleave')));
    await expect.poll(async () => (await spot(page)).light).toBeLessThan(0.05);
  });

  test('the far lights lean with it', async ({ page }) => {
    await page.goto('/');
    const before = await lights(page);
    await page.mouse.move(100, 100);
    await page.mouse.move(1300, 800);
    await expect.poll(async () => (await lights(page)).filter((l, i) => l !== before[i]).length).toBe(3);
  });
});

test.describe('on a touch screen', () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 }, reducedMotion: 'no-preference' });

  test('the light changes from section to section, without a mouse', async ({ page }) => {
    await page.goto('/');
    expect(await mood(page)).toBe('opening');
    const seen = new Set<string | null>();
    for (const id of ['about', 'ai', 'projects', 'skills', 'contact']) {
      await jumpTo(page, id);
      // The light changes a moment after the page has moved.
      await page.waitForTimeout(150);
      await expect.poll(() => mood(page)).not.toBe('opening');
      seen.add(await mood(page));
    }
    expect(seen.size).toBeGreaterThan(1);
    expect((await spot(page)).light).toBe(0);
    await jumpTo(page, 'home');
    await expect.poll(() => mood(page)).toBe('opening');
  });
});

test('people who prefer less motion get lights that stay where they are', async ({ page }) => {
  await page.goto('/');
  await page.mouse.move(100, 100);
  await page.mouse.move(1300, 800);
  for (const light of await lights(page)) expect(light).toContain('none');
  expect((await spot(page)).light).toBe(0);
});
