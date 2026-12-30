import type { Page } from '@playwright/test';
import { sections } from '../src/data/navigation.ts';
import { projects } from '../src/data/projects.ts';
import { expect, expectScrolledTo, mainMenu, test } from './helpers.ts';

const inHeader = sections.filter((s) => s.inHeader);
const last = sections.at(-1)!;

const mobileMenu = (page: Page) => page.getByRole('navigation', { name: 'Mobile' });
const openMenu = (page: Page) => page.getByRole('button', { name: 'Open menu' });
/** Safari only stops at links when Option is held. */
const tab = (page: Page) => page.keyboard.press(page.context().browser()?.browserType().name() === 'webkit' ? 'Alt+Tab' : 'Tab');

test.describe('header links', () => {
  // Smooth scrolling is part of what is tested here.
  test.use({ reducedMotion: 'no-preference' });

  for (const { id, label } of inHeader) {
    test(`"${label}" moves to its section and is marked as current`, async ({ page }) => {
      await page.goto('/');
      const link = mainMenu(page).getByRole('link', { name: label, exact: true });
      await link.click();
      await expect(page).toHaveURL(`/#${id}`);
      await expectScrolledTo(page, page.locator(`#${id}`));
      await expect(page.locator(`#${id}`)).toBeFocused();
      await expect(link).toHaveAttribute('aria-current', 'location');
      await expect(mainMenu(page).locator('[aria-current]')).toHaveCount(1);
    });
  }
});

test('a link straight to a section opens the page at that section', async ({ page }) => {
  await page.goto('/#projects');
  await expectScrolledTo(page, page.locator('#projects'));
  await expect(mainMenu(page).locator('[aria-current]')).toHaveAttribute('href', '/#projects');
});

test('a section link on a project page returns home at that section', async ({ page }) => {
  await page.goto(`/projects/${projects[0].slug}`);
  await expect(mainMenu(page).locator('[aria-current]')).toHaveCount(0);
  await mainMenu(page).locator(`a[href="/#${last.id}"]`).click();
  await expect(page).toHaveURL(`/#${last.id}`);
  await expectScrolledTo(page, page.locator(`#${last.id}`));
});

test('going back from a project returns to the same place on the home page', async ({ page }) => {
  await page.goto('/#projects');
  const link = page.getByRole('link', { name: `Project details: ${projects.at(-1)!.title}` });
  await link.scrollIntoViewIfNeeded();
  const before = await page.evaluate(() => scrollY);
  await link.click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(projects.at(-1)!.title);
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
  await page.goBack();
  await expect.poll(() => page.evaluate(() => scrollY)).toBeCloseTo(before, -1);
});

test('the skip link is the first stop for the keyboard and jumps to the content', async ({ page }) => {
  await page.goto('/');
  const skip = page.getByRole('link', { name: 'Skip to content' });
  await expect(skip).not.toBeInViewport();
  await tab(page);
  await expect(skip).toBeFocused();
  await expect(skip).toBeInViewport();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('main')).toBeFocused();
});

test.describe('mobile menu', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test('opens, goes to a section and closes', async ({ page }) => {
    await page.goto('/');
    const menu = page.getByRole('navigation', { name: 'Mobile' });
    await expect(mainMenu(page)).toBeHidden();
    await expect(menu).toBeHidden();

    await page.getByRole('button', { name: 'Open menu' }).click();
    await expect(menu.getByRole('link')).toHaveText(sections.map((s) => s.label));

    await menu.locator('a[href="/#projects"]').click();
    await expect(menu).toBeHidden();
    await expect(page.getByRole('button', { name: 'Open menu' })).toHaveAttribute('aria-expanded', 'false');
    await expectScrolledTo(page, page.locator('#projects'));
  });

  test('closes with Escape and gives focus back to its button', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Open menu' }).click();
    await tab(page);
    await expect(page.getByRole('navigation', { name: 'Mobile' }).getByRole('link').first()).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('navigation', { name: 'Mobile' })).toBeHidden();
    await expect(page.getByRole('button', { name: 'Open menu' })).toBeFocused();
  });

  test('works from a project page', async ({ page }) => {
    await page.goto(`/projects/${projects[0].slug}`);
    await page.getByRole('button', { name: 'Open menu' }).click();
    await page.getByRole('navigation', { name: 'Mobile' }).locator('a[href="/#github"]').click();
    await expect(page).toHaveURL('/#github');
    await expectScrolledTo(page, page.locator('#github'));
  });

  test('closes when the page outside it is tapped, and the tap does nothing else', async ({ page }) => {
    await page.goto('/');
    await openMenu(page).click();
    // Something that can be pressed, in the part of the page that the menu leaves in sight.
    const under = page.getByRole('main').getByRole('link').first();
    await under.evaluate((el) => window.scrollBy({ top: el.getBoundingClientRect().bottom - innerHeight + 40, behavior: 'instant' }));
    const box = (await under.boundingBox())!;
    const address = page.url();
    await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
    await expect(mobileMenu(page)).toBeHidden();
    await expect(openMenu(page)).toBeFocused();
    expect(page.url()).toBe(address);
  });

  test('keeps the page behind it still while it is open', async ({ page }) => {
    await page.goto('/');
    await openMenu(page).click();
    await page.mouse.move(195, 780);
    await page.mouse.wheel(0, 500);
    await page.waitForTimeout(300);
    expect(await page.evaluate(() => scrollY)).toBe(0);
    await page.keyboard.press('Escape');
    await page.mouse.wheel(0, 500);
    await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(0);
  });

  test('closes when the keyboard moves on past its last link', async ({ page }) => {
    await page.goto('/');
    await openMenu(page).click();
    await mobileMenu(page).getByRole('link').last().focus();
    await tab(page);
    await expect(mobileMenu(page)).toBeHidden();
    await expect(page.getByRole('main').locator(':focus')).toBeInViewport();
  });

  test('closes when the screen becomes wide enough for the full menu', async ({ page }) => {
    await page.goto('/');
    await openMenu(page).click();
    await page.setViewportSize({ width: 1366, height: 768 });
    await expect(mainMenu(page)).toBeVisible();
    await expect(mobileMenu(page)).toBeHidden();
    await page.mouse.move(600, 500);
    await page.mouse.wheel(0, 500);
    await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(0);
    await page.setViewportSize({ width: 390, height: 844 });
    await expect(openMenu(page)).toBeVisible();
    await expect(mobileMenu(page)).toBeHidden();
  });

  test('closes when the visitor goes back', async ({ page }) => {
    await page.goto('/#projects');
    await page.getByRole('link', { name: `Project details: ${projects[0].title}` }).click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(projects[0].title);
    await openMenu(page).click();
    await expect(mobileMenu(page)).toBeVisible();
    await page.goBack();
    await expect(page).toHaveURL('/#projects');
    await expect(mobileMenu(page)).toBeHidden();
  });

  test('has comfortable touch targets on the smallest phones', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 568 });
    await page.goto('/');
    await openMenu(page).click();
    const header = page.getByRole('banner');
    for (const target of [...(await header.getByRole('button').all()), ...(await header.getByRole('link').all())]) {
      const box = (await target.boundingBox())!;
      expect(Math.min(box.width, box.height), await target.innerText()).toBeGreaterThanOrEqual(44);
    }
  });

  // A phone on its side, with the browser's own bars taking up part of the height.
  for (const size of [{ width: 568, height: 232 }, { width: 800, height: 280 }]) {
    test(`reaches and marks every section at ${size.width} x ${size.height}`, async ({ page }) => {
      await page.setViewportSize(size);
      await page.goto('/');
      for (const { id } of sections) {
        await openMenu(page).click();
        const box = (await mobileMenu(page).boundingBox())!;
        expect(box.y + box.height).toBeLessThanOrEqual(size.height);
        await mobileMenu(page).locator(`a[href="/#${id}"]`).click();
        await expectScrolledTo(page, page.locator(`#${id}`));
        await expect(page.locator('#mobile-menu [aria-current]')).toHaveAttribute('href', `/#${id}`);
      }
    });
  }
});

test.describe('mobile menu motion', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  /** Presses the menu button and returns every height the menu has on the way, with whether it could be used then. */
  const press = (page: Page) =>
    page.evaluate(async () => {
      const menu = document.getElementById('mobile-menu')!;
      document.querySelector<HTMLElement>('[aria-controls="mobile-menu"]')!.click();
      const seen: { height: number; usable: boolean }[] = [];
      for (const end = performance.now() + 500; performance.now() < end; ) {
        await new Promise(requestAnimationFrame);
        seen.push({ height: menu.getBoundingClientRect().height, usable: !menu.inert });
      }
      return seen;
    });
  const between = (seen: { height: number }[]) => {
    const full = Math.max(...seen.map((s) => s.height));
    return seen.filter((s) => s.height > 1 && s.height < full - 1).length;
  };

  test.describe('normally', () => {
    test.use({ reducedMotion: 'no-preference' });

    test('it slides open and closed, and cannot be used while closing', async ({ page }) => {
      await page.goto('/');
      const opening = await press(page);
      expect(between(opening)).toBeGreaterThan(2);
      expect(opening.at(-1)!.height).toBeGreaterThan(200);
      expect(opening.every((s) => s.usable)).toBe(true);
      const closing = await press(page);
      expect(between(closing)).toBeGreaterThan(2);
      expect(closing.at(-1)!.height).toBe(0);
      expect(closing.some((s) => s.usable)).toBe(false);
    });

    test('fast presses leave it as the last one asked', async ({ page }) => {
      await page.goto('/');
      const button = page.locator('[aria-controls="mobile-menu"]');
      for (let i = 0; i < 5; i++) await button.click();
      await expect(button).toHaveAttribute('aria-expanded', 'true');
      await expect(mobileMenu(page).getByRole('link').last()).toBeInViewport({ ratio: 1 });
      for (let i = 0; i < 5; i++) await button.click();
      await expect(button).toHaveAttribute('aria-expanded', 'false');
      await expect(mobileMenu(page)).toBeHidden();
    });

    test('a link still scrolls all the way to its section', async ({ page }) => {
      await page.goto('/');
      await openMenu(page).click();
      await mobileMenu(page).locator('a[href="/#github"]').click();
      await expectScrolledTo(page, page.locator('#github'));
      await expect(page.locator('#github')).toBeFocused();
    });
  });

  test('it opens and closes at once for visitors who prefer less motion', async ({ page }) => {
    await page.goto('/');
    expect(between(await press(page))).toBe(0);
    expect(between(await press(page))).toBe(0);
  });
});

test('the open mobile menu covers the page without moving it', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.evaluate(async () => void (await document.fonts.ready));
  const place = () => page.locator('#about').evaluate((el) => [Math.round(el.getBoundingClientRect().top + scrollY), document.documentElement.scrollHeight]);
  const before = await place();
  await page.getByRole('button', { name: 'Open menu' }).click();
  await expect(page.getByRole('navigation', { name: 'Mobile' })).toBeVisible();
  expect(await place()).toEqual(before);
});
