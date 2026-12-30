import type { Locator, Page } from '@playwright/test';
import { expect, pages, test } from './helpers.ts';

/** A small phone, a common phone, a tablet and a phone held sideways, all used with a finger. */
const screens = [[320, 640], [390, 844], [820, 1180], [844, 390]];
test.use({ hasTouch: true });

/**
 * Links, buttons and fields that are hard to hit: under 44 x 44 px, or under 24 x 24 px for a link inside a sentence.
 * Two that overlap are listed too, because a tap between them can open the wrong one. The moving bodies in data-tap="nearest"
 * give each tap to the nearest one instead, which github.spec.ts checks.
 */
const hardToTap = (part: Locator) =>
  part.evaluate((root) => {
    const targets = new Set<HTMLElement>();
    for (const el of root.querySelectorAll<HTMLElement>('a[href], button, input, select, textarea')) {
      // A radio button is as large as the label around it.
      const target = el.closest('label') ?? el;
      if (target.checkVisibility({ visibilityProperty: true })) targets.add(target);
    }
    const nearestWins = (a: Element, b: Element) => a.closest('[data-tap="nearest"]')?.contains(b) ?? false;
    const found: string[] = [];
    const seen: { name: string; el: HTMLElement; box: DOMRect }[] = [];
    for (const el of targets) {
      const box = el.getBoundingClientRect();
      const name = `"${(el.getAttribute('aria-label') ?? (el.innerText.trim() || el.id)).split('\n')[0].slice(0, 40)}"`;
      const inSentence = el.matches('a') && [...el.parentElement!.childNodes].some((n) => n.nodeType === Node.TEXT_NODE && n.textContent!.trim());
      const least = inSentence ? 24 : 44;
      if (Math.min(box.width, box.height) < least - 0.5) found.push(`${name} is ${Math.round(box.width)} x ${Math.round(box.height)} px`);
      for (const other of seen) {
        const across = Math.min(box.right, other.box.right) - Math.max(box.left, other.box.left);
        const down = Math.min(box.bottom, other.box.bottom) - Math.max(box.top, other.box.top);
        if (across > 1 && down > 1 && !other.el.contains(el) && !nearestWins(el, other.el)) found.push(`${name} overlaps ${other.name} by ${Math.round(down)} px`);
      }
      seen.push({ name, el, box });
    }
    return found;
  });

/** Photos and screenshots that are stretched or did not load. An image that fills a frame may be cropped, but not stretched. */
const stretched = (page: Page) =>
  page.locator('img').evaluateAll((all) =>
    Promise.all((all as HTMLImageElement[]).map(async (img) => {
      img.loading = 'eager';
      await img.decode().catch(() => {});
      const change = (img.clientWidth / img.clientHeight) / (img.naturalWidth / img.naturalHeight);
      const kept = getComputedStyle(img).objectFit !== 'fill' || Math.abs(change - 1) < 0.02;
      return img.naturalWidth && kept ? [] : [img.alt];
    })).then((found) => found.flat()));

for (const path of pages) {
  test(`${path} works on phones and tablets`, async ({ page }) => {
    await page.goto(path);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    for (const [width, height] of screens) {
      await page.setViewportSize({ width, height });
      const at = `at ${width} x ${height}`;
      expect.soft(await page.evaluate(() => document.documentElement.scrollWidth), `page width ${at}`).toBeLessThanOrEqual(width);
      expect.soft(await hardToTap(page.locator('body')), `hard to tap ${at}`).toEqual([]);
      expect.soft(await stretched(page), `stretched images ${at}`).toEqual([]);
    }
  });
}

test('the menu fits the screen and every link in it can be reached', async ({ page }) => {
  await page.goto('/');
  const menu = page.getByRole('navigation', { name: 'Mobile' });
  for (const [width, height] of screens) {
    await page.setViewportSize({ width, height });
    await page.getByRole('button', { name: 'Open menu' }).click();
    await expect(menu).toBeInViewport({ ratio: 1 });
    expect.soft(await hardToTap(menu), `hard to tap at ${width} x ${height}`).toEqual([]);
    for (const link of [menu.getByRole('link').last(), menu.getByRole('link').first()]) {
      await link.scrollIntoViewIfNeeded();
      await expect(link).toBeInViewport({ ratio: 1 });
    }
    await page.getByRole('button', { name: 'Close menu' }).click();
    await expect(menu).toBeHidden();
  }
});

test('the form fields are large enough that an iPhone does not zoom in on them', async ({ page }) => {
  await page.goto('/#contact');
  const sizes = await page.getByRole('form').getByRole('textbox').evaluateAll((all) => all.map((el) => parseFloat(getComputedStyle(el).fontSize)));
  expect(sizes).toHaveLength(3);
  expect(Math.min(...sizes)).toBeGreaterThanOrEqual(16);
});
