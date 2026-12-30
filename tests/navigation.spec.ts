import { sections } from '../src/data/navigation.ts';
import { projects } from '../src/data/projects.ts';
import { expect, expectScrolledTo, mainMenu, test } from './helpers.ts';

const inHeader = sections.filter((s) => s.inHeader);
const last = sections.at(-1)!;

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
  expect(await page.evaluate(() => scrollY)).toBe(0);
  await page.goBack();
  await expect.poll(() => page.evaluate(() => scrollY)).toBeCloseTo(before, -1);
});

test('the skip link is the first stop for the keyboard and jumps to the content', async ({ page }) => {
  await page.goto('/');
  const skip = page.getByRole('link', { name: 'Skip to content' });
  await expect(skip).not.toBeInViewport();
  await page.keyboard.press('Tab');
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
    await page.keyboard.press('Tab');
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
});

test('the open mobile menu covers the page without moving it', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const place = () => page.locator('#about').evaluate((el) => [Math.round(el.getBoundingClientRect().top + scrollY), document.documentElement.scrollHeight]);
  const before = await place();
  await page.getByRole('button', { name: 'Open menu' }).click();
  await expect(page.getByRole('navigation', { name: 'Mobile' })).toBeVisible();
  expect(await place()).toEqual(before);
});
