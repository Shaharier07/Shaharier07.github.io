import type { Page } from '@playwright/test';
import { expect, pages, test, unknownPage } from './helpers.ts';

const state = (page: Page) => page.evaluate(() => document.documentElement.dataset.cursor);
/** Where the middle of a part of the cursor is. */
const middle = (page: Page, part: 'dot' | 'ring') =>
  page.locator(`.cursor-${part}`).evaluate((el) => {
    const { x, y, width, height } = el.getBoundingClientRect();
    return { x: x + width / 2, y: y + height / 2 };
  });
/** How many pixels of the tail are lit. */
const tail = (page: Page) =>
  page.locator('canvas.comet').evaluate((el: HTMLCanvasElement) => {
    const { data } = el.getContext('2d')!.getImageData(0, 0, el.width, el.height);
    let lit = 0;
    for (let i = 3; i < data.length; i += 4) if (data[i] > 8) lit += 1;
    return lit;
  });
const nativeCursor = (page: Page, selector: string) => page.locator(selector).first().evaluate((el) => getComputedStyle(el).cursor);

test.describe('with animations on', () => {
  test.use({ reducedMotion: 'no-preference' });

  for (const path of pages) {
    test(`the cursor glides after the pointer on ${path}`, async ({ page }) => {
      await page.goto(path);
      // More than one move: the first can come before the page listens.
      await expect.poll(async () => {
        await page.mouse.move(200, 290);
        await page.mouse.move(200, 300);
        return state(page);
      }).toBeDefined();
      await expect.poll(async () => Math.abs((await middle(page, 'ring')).x - 200)).toBeLessThan(1);
      // Notes where the ring is in every frame. Looking once from outside would depend on how busy the computer is.
      await page.evaluate(() => {
        const seen: number[] = [];
        Object.assign(window, { seen });
        const ring = document.querySelector('.cursor-ring')!;
        const look = () => {
          const { x, width } = ring.getBoundingClientRect();
          seen.push(x + width / 2);
          requestAnimationFrame(look);
        };
        look();
      });
      await page.mouse.move(700, 500);
      const dot = await middle(page, 'dot');
      expect(dot.x).toBeCloseTo(700, 0);
      expect(dot.y).toBeCloseTo(500, 0);
      await expect.poll(async () => Math.abs((await middle(page, 'ring')).x - 700), { message: 'the ring catches up' }).toBeLessThan(1);
      const between = await page.evaluate(() => (window as unknown as { seen: number[] }).seen.filter((x) => x > 210 && x < 690).length);
      expect(between, 'after gliding there in several steps').toBeGreaterThan(2);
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
    // The browser's own cursor is back. Safari calls it "auto", the others "text".
    expect(await nativeCursor(page, 'textarea')).toMatch(/^(text|auto)$/);
    await expect(page.locator('.cursor-ring')).toHaveCSS('opacity', '0');
  });

  test('a fast mouse draws a tail, and at rest everything fades and stops working', async ({ page }) => {
    await page.addInitScript(() => {
      const ask = window.requestAnimationFrame.bind(window);
      Object.assign(window, { asked: 0 });
      window.requestAnimationFrame = (draw) => ((window as unknown as { asked: number }).asked += 1, ask(draw));
    });
    const asked = () => page.evaluate(() => (window as unknown as { asked: number }).asked);
    // The not-found page has no animated drawing, so every frame here belongs to the cursor and the lights.
    await page.goto(unknownPage);
    await page.mouse.move(200, 300);
    await expect.poll(async () => {
      await page.mouse.move(900, 500, { steps: 12 });
      await page.mouse.move(200, 300, { steps: 12 });
      return tail(page);
    }).toBeGreaterThan(300);
    await expect.poll(() => tail(page)).toBe(0);
    await expect.poll(async () => {
      const before = await asked();
      await page.waitForTimeout(250);
      return (await asked()) - before;
    }, { message: 'a resting mouse costs nothing' }).toBe(0);
  });

  test('it answers to glass cards', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('figure').first().hover();
    await expect.poll(() => state(page)).toBe('card');
    expect(await nativeCursor(page, 'h1')).toBe('none');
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
  await expect(page.locator('canvas.comet')).toHaveCount(0);
});

test.describe('on a touch screen', () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 }, reducedMotion: 'no-preference' });

  test('there is no drawn cursor', async ({ page }) => {
    await page.goto('/');
    await page.touchscreen.tap(200, 700);
    expect(await state(page)).toBeUndefined();
    await expect(page.locator('.cursor-dot')).toHaveCSS('opacity', '0');
    await expect(page.locator('canvas.comet')).toHaveCount(0);
  });
});
