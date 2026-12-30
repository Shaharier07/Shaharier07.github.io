import type { Page } from '@playwright/test';
import { site } from '../src/data/site.ts';
import { expect, test } from './helpers.ts';

const portrait = (page: Page) => page.getByRole('img', { name: `Portrait of ${site.name}` });

test.beforeEach(async ({ page }) => {
  await page.goto('/');
});

test('the portrait is large on a desktop screen', async ({ page }) => {
  const box = (await portrait(page).boundingBox())!;
  expect(box.width).toBeGreaterThanOrEqual(450);
  expect(box.width).toBeLessThanOrEqual(550);
  expect(box.height).toBeGreaterThanOrEqual(500);
  expect(box.height).toBeLessThanOrEqual(650);
});

test('the photo loads, fills its frame without distortion and is sharp enough', async ({ page }) => {
  await expect(portrait(page)).toHaveCSS('object-fit', 'cover');
  const natural = () => portrait(page).evaluate((img: HTMLImageElement) => ({ width: img.naturalWidth, height: img.naturalHeight }));
  await expect.poll(async () => (await natural()).width).toBeGreaterThan(0);
  const [photo, box] = [await natural(), (await portrait(page).boundingBox())!];
  expect(photo.width).toBeGreaterThanOrEqual(box.width);
  expect(photo.height).toBeGreaterThanOrEqual(box.height);
});

for (const [width, height] of [[320, 640], [390, 844], [768, 1024], [1024, 768]]) {
  test(`the whole portrait is on screen at ${width} x ${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    // Less than a pixel may be outside, from rounding.
    await expect(portrait(page)).toBeInViewport({ ratio: 0.99 });
    const header = (await page.getByRole('banner').boundingBox())!;
    const box = (await portrait(page).boundingBox())!;
    expect(box.y, 'below the header').toBeGreaterThanOrEqual(header.y + header.height);
  });
}

test('a phone held sideways shows the headline beside the photo', async ({ page }) => {
  await page.setViewportSize({ width: 844, height: 390 });
  await expect(page.getByRole('heading', { level: 1 })).toBeInViewport({ ratio: 1 });
  await expect(portrait(page)).toBeInViewport({ ratio: 0.5 });
  const [headline, photo] = [(await page.getByRole('heading', { level: 1 }).boundingBox())!, (await portrait(page).boundingBox())!];
  expect(headline.x + headline.width).toBeLessThanOrEqual(photo.x);
});

for (const [width, height] of [[320, 640], [360, 740], [390, 844], [768, 1024], [844, 390], [1024, 768], [1440, 900]]) {
  test(`the name fits on the photo at ${width} x ${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    const free = await page.locator('figcaption p').first().evaluate((el) => {
      const text = document.createRange();
      text.selectNodeContents(el);
      const caption = el.parentElement!;
      return caption.getBoundingClientRect().right - parseFloat(getComputedStyle(caption).paddingRight) - text.getBoundingClientRect().right;
    });
    expect(free).toBeGreaterThanOrEqual(-1);
  });
}
