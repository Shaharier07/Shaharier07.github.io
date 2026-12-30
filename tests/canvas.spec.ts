import type { Locator } from '@playwright/test';
import { agentRequests } from '../src/data/ai.ts';
import { expect, openIn, pages, test, themes } from './helpers.ts';

/** How many pixels have something drawn on them. */
const drawnPixels = (canvas: Locator) =>
  canvas.evaluate((el: HTMLCanvasElement) => {
    const { data } = el.getContext('2d')!.getImageData(0, 0, el.width || 1, el.height || 1);
    let count = 0;
    for (let i = 3; i < data.length; i += 4) if (data[i] > 0) count += 1;
    return count;
  });

const picture = (canvas: Locator) => canvas.evaluate((el: HTMLCanvasElement) => el.toDataURL());

/** Whether the drawing changes within the next 20 screen updates. */
const moves = (canvas: Locator) =>
  canvas.evaluate(async (el: HTMLCanvasElement) => {
    const before = el.toDataURL();
    for (let i = 0; i < 20; i++) await new Promise(requestAnimationFrame);
    return el.toDataURL() !== before;
  });

test('every canvas has a name for screen readers', async ({ page }) => {
  for (const path of pages) {
    await page.goto(path);
    if (path === '/') await expect(page.locator('canvas')).not.toHaveCount(0);
    for (const canvas of await page.locator('canvas').all()) {
      await expect(canvas).toHaveRole('img');
      await expect(canvas).toHaveAccessibleName(/\w+ \w+/);
    }
  }
});

test('the network beside the request picker is drawn and named again for each request', async ({ page }) => {
  await page.goto('/');
  const canvas = page.locator('#ai canvas');
  await canvas.scrollIntoViewIfNeeded();
  const names = new Set<string>();
  const drawings = new Set<string>();
  for (const { request } of agentRequests) {
    await page.getByRole('radio', { name: request }).check();
    await expect(canvas).toHaveAccessibleName(/\d+ agents? lit/);
    names.add((await canvas.getAttribute('aria-label'))!);
    // The new drawing appears a moment after the choice.
    await expect.poll(async () => drawings.has(await picture(canvas))).toBe(false);
    await expect.poll(() => drawnPixels(canvas)).toBeGreaterThan(1000);
    drawings.add(await picture(canvas));
  }
  expect(names.size).toBeGreaterThan(1);
});

for (const reducedMotion of ['reduce', 'no-preference'] as const) {
  const motion = reducedMotion === 'reduce' ? 'holds still' : 'moves';
  test.describe(`with ${reducedMotion === 'reduce' ? 'reduced' : 'normal'} motion`, () => {
    test.use({ reducedMotion });

    for (const theme of themes) {
      test(`every canvas is drawn and ${motion} in the ${theme} theme`, async ({ page }) => {
        await openIn(page, theme);
        await page.evaluate(() => document.fonts.ready);
        for (const canvas of await page.locator('canvas').all()) {
          await canvas.scrollIntoViewIfNeeded();
          await expect.poll(() => drawnPixels(canvas)).toBeGreaterThan(1000);
          await expect.poll(() => moves(canvas)).toBe(reducedMotion === 'no-preference');
        }
      });
    }
  });
}

test.describe('off screen', () => {
  test.use({ reducedMotion: 'no-preference' });

  test('a canvas pauses', async ({ page }) => {
    await page.goto('/');
    const canvas = page.locator('canvas').first();
    await expect.poll(() => moves(canvas)).toBe(true);
    await page.getByRole('contentinfo').scrollIntoViewIfNeeded();
    await expect(canvas).not.toBeInViewport();
    await expect.poll(() => moves(canvas)).toBe(false);
  });
});

test.describe('on a sharp screen', () => {
  test.use({ deviceScaleFactor: 2, reducedMotion: 'no-preference' });

  test('the canvases keep their size, so the page does not grow by itself', async ({ page }) => {
    await page.goto('/');
    /** Every height seen in 60 screen updates, about one second. A steady page gives a single entry. */
    const heights = () =>
      page.evaluate(async () => {
        const seen = new Set<string>();
        for (let i = 0; i < 60; i++) {
          await new Promise(requestAnimationFrame);
          const canvases = [...document.querySelectorAll('canvas')].map((c) => Math.round(c.getBoundingClientRect().height));
          seen.add(`page ${document.documentElement.scrollHeight}, canvases ${canvases.join(' and ')}`);
        }
        return [...seen];
      });

    // Not scrollIntoViewIfNeeded, which waits for a steady element and would hide the reason for a failure.
    await page.locator('#ai canvas').evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
    await expect(page.getByTestId('github-source')).toContainText('Live from GitHub');
    expect(await heights()).toHaveLength(1);
    for (const { request } of [agentRequests[0], agentRequests.at(-1)!]) {
      await page.getByRole('radio', { name: request }).check();
      expect(await heights(), request).toHaveLength(1);
    }
  });
});
