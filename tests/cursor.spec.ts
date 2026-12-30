import type { Page } from '@playwright/test';
import { expect, pages, test } from './helpers.ts';

const state = (page: Page) => page.evaluate(() => document.documentElement.dataset.cursor);
/** Where the middle of a part of the cursor is. */
const middle = (page: Page, part: 'dot' | 'ring') =>
  page.locator(`.cursor-${part}`).evaluate((el) => {
    const { x, y, width, height } = el.getBoundingClientRect();
    return { x: x + width / 2, y: y + height / 2 };
  });
const nativeCursor = (page: Page, selector: string) => page.locator(selector).first().evaluate((el) => getComputedStyle(el).cursor);

test.describe('with animations on', () => {
  test.use({ reducedMotion: 'no-preference' });

  for (const path of pages) {
    test(`the cursor glides after the pointer on ${path}`, async ({ page }) => {
      await page.goto(path);
      await page.mouse.move(200, 300);
      await expect.poll(() => state(page)).toBeDefined();
      await page.mouse.move(700, 500);
      const dot = await middle(page, 'dot');
      expect(dot.x).toBeCloseTo(700, 0);
      expect(dot.y).toBeCloseTo(500, 0);
      const ring = await middle(page, 'ring');
      expect(ring.x, 'the ring starts behind').toBeLessThan(695);
      await expect.poll(async () => Math.abs((await middle(page, 'ring')).x - 700), { message: 'and catches up' }).toBeLessThan(1);
    });
  }

  test('it grows over links and gives way to the text cursor in form fields', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('link', { name: 'View My Projects' }).hover();
    await expect.poll(() => state(page)).toBe('link');
    expect(await nativeCursor(page, 'h1')).toBe('none');
    await expect.poll(async () => (await page.locator('.cursor-ring').evaluate((el) => (el as HTMLElement).offsetWidth))).toBe(58);
    await page.getByLabel('Message', { exact: true }).hover();
    await expect.poll(() => state(page)).toBe('text');
    expect(await nativeCursor(page, 'textarea')).toBe('text');
    await expect(page.locator('.cursor-ring')).toHaveCSS('opacity', '0');
  });

  test('it never gets in the way of a click and stays after moving to another page', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('link', { name: /^Project details/ }).first().click();
    await expect(page).toHaveURL(/\/projects\//);
    await page.mouse.move(400, 400);
    await expect.poll(() => state(page)).toBeDefined();
  });
});

test('people who prefer less motion keep the normal cursor', async ({ page }) => {
  await page.goto('/');
  await page.mouse.move(300, 300);
  await page.mouse.move(500, 400);
  expect(await state(page)).toBeUndefined();
  expect(await nativeCursor(page, 'h1')).not.toBe('none');
});

test.describe('on a touch screen', () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 }, reducedMotion: 'no-preference' });

  test('there is no drawn cursor', async ({ page }) => {
    await page.goto('/');
    await page.touchscreen.tap(200, 700);
    expect(await state(page)).toBeUndefined();
    await expect(page.locator('.cursor-dot')).toHaveCSS('opacity', '0');
  });
});
