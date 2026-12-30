import type { Locator, Page } from '@playwright/test';
import { footer } from '../src/data/footer.ts';
import { sections } from '../src/data/navigation.ts';
import { site } from '../src/data/site.ts';
import { routes } from '../src/seo.ts';
import { expect, expectScrolledTo, pages, test, unknownPage, watchForErrors } from './helpers.ts';

const foot = (page: Page) => page.getByRole('contentinfo');
const nav = (page: Page) => foot(page).getByRole('navigation', { name: 'Footer' });
const toTop = (page: Page) => foot(page).getByRole('button', { name: 'Back to top' });
const links = footer.groups.flatMap((group) => group.links);
const inside = links.filter((link) => !link.icon);
const scrolled = (page: Page) => page.evaluate(() => Math.round(scrollY));

test('it says who I am, what I do and how to reach me, on every page', async ({ page }) => {
  for (const path of ['/', routes.at(-1)!, unknownPage]) {
    await page.goto(path);
    await expect(foot(page).getByText(site.name, { exact: true })).toBeVisible();
    await expect(foot(page).getByText(`${site.role} | Software Quality Assurance Engineer`)).toBeVisible();
    await expect(foot(page).locator('.footer-specialties li')).toHaveText(['AI-Driven Testing', 'Test Automation', 'API Testing', 'Quality Engineering']);
    await expect(foot(page).getByRole('link', { name: site.email })).toHaveAttribute('href', `mailto:${site.email}`);
    await expect(foot(page).getByText('Open to opportunities')).toHaveCount(site.openToOpportunities ? 1 : 0);
    await expect(foot(page)).toContainText(`© ${new Date().getFullYear()} ${site.name}. All rights reserved.`);
    await expect(foot(page)).not.toContainText(site.location);
  }
});

test('the links stand in three groups, and no address appears twice', async ({ page }) => {
  await page.goto('/');
  await expect(nav(page).getByRole('heading')).toHaveText(['Explore', 'Expertise', 'Portfolio']);
  for (const group of footer.groups) {
    const list = nav(page).getByRole('list', { name: group.name });
    await expect(list.getByRole('link')).toHaveText(group.links.map((link) => new RegExp(`^${link.label}`)));
  }
  const addresses = await foot(page).getByRole('link').evaluateAll((all) => all.map((a) => a.getAttribute('href')));
  expect(new Set(addresses).size).toBe(addresses.length);
});

test('every address in the footer exists', () => {
  const known = [...sections.map((s) => `/#${s.id}`), ...routes, site.github, site.linkedin];
  for (const { href, label } of links) expect(known, label).toContain(href);
});

for (const from of ['/', routes.at(-1)!]) {
  test(`every link leads to the right place from ${from}`, async ({ page }) => {
    for (const { href, label } of inside) {
      await page.goto(from);
      await nav(page).getByRole('link', { name: label, exact: true }).click();
      await expect(page).toHaveURL(href);
      const id = href.split('#')[1];
      if (id) await expectScrolledTo(page, page.locator(`#${id}`));
      else {
        await expect(page.getByRole('heading', { level: 1 })).toContainText(label);
        await expect.poll(() => scrolled(page)).toBe(0);
      }
    }
  });
}

test('the profiles open in a new tab', async ({ page }) => {
  await page.goto('/');
  for (const { href, label } of links.filter((link) => link.icon)) {
    const link = nav(page).getByRole('link', { name: `${label} (opens in a new tab)` });
    await expect(link).toHaveAttribute('href', href);
    await expect(link).toHaveAttribute('target', '_blank');
    await expect(link).toHaveAttribute('rel', /noopener/);
  }
});

test('the year is the one of the visit, not the one the page was built in', async ({ page }) => {
  const errors = watchForErrors(page);
  await page.clock.setFixedTime(new Date('2031-03-01T12:00:00'));
  await page.goto('/projects/api-testing-projects');
  await expect(foot(page)).toContainText('© 2031');
  expect(errors.filter((error) => !error.includes('ERR_FAILED'))).toEqual([]);
});

test.describe('back to top', () => {
  for (const reducedMotion of ['no-preference', 'reduce'] as const) {
    test.describe(`with motion: ${reducedMotion}`, () => {
      test.use({ reducedMotion });
      test('it brings the page and the keyboard back to the start', async ({ page }) => {
        for (const path of ['/', '/projects/api-testing-projects']) {
          await page.goto(path);
          await toTop(page).focus();
          await expect.poll(() => scrolled(page)).toBeGreaterThan(0);
          await page.keyboard.press('Enter');
          await expect.poll(() => scrolled(page)).toBe(0);
          await expect(page.getByRole('main')).toBeFocused();
          // It works again on the next visit to the end of the page.
          await toTop(page).click();
          await expect.poll(() => scrolled(page)).toBe(0);
        }
      });
    });
  }
});

test.describe('layout', () => {
  const blocks = (page: Page) => foot(page).locator('.footer-grid > div, .footer-group').evaluateAll((all) =>
    all.map((el) => el.getBoundingClientRect()).map(({ left, top, bottom }) => ({ left: Math.round(left), top: Math.round(top), bottom: Math.round(bottom) })));
  const different = (values: number[]) => new Set(values).size;

  test('the four fields of work fit on one line on a desktop, and no dot is left at the end of a line', async ({ page }) => {
    await page.goto('/');
    const rows = () => foot(page).locator('.footer-specialties li').evaluateAll((all) => new Set(all.map((el) => el.getBoundingClientRect().top)).size);
    await page.setViewportSize({ width: 1440, height: 900 });
    expect(await rows()).toBe(1);
    await page.setViewportSize({ width: 390, height: 844 });
    expect(await rows()).toBe(2);
  });

  test('wide screens show four columns, tablets two by two, and phones one below the other', async ({ page }) => {
    await page.goto('/');
    for (const [width, columns] of [[1920, 4], [1440, 4], [1024, 4], [820, 2], [768, 2], [430, 1], [390, 1], [320, 1]]) {
      await page.setViewportSize({ width, height: 900 });
      const found = await blocks(page);
      expect(found, `${width}`).toHaveLength(4);
      expect(different(found.map((b) => b.left)), `columns at ${width}`).toBe(columns);
      expect(different(found.map((b) => b.top)), `rows at ${width}`).toBe(4 / columns);
      if (columns === 1) for (const [i, b] of found.slice(1).entries()) expect(b.top - found[i].bottom, 'room between the groups').toBeGreaterThanOrEqual(32);
    }
  });

  test('nothing is cut off or runs out of the screen, and the name stays on one line', async ({ page }) => {
    for (const path of ['/', pages.at(-1)!]) {
      await page.goto(path);
      for (const width of [320, 344, 390, 480, 600, 768, 900, 1024, 1280, 1440, 1920]) {
        await page.setViewportSize({ width, height: 900 });
        const wrong = await foot(page).evaluate((el) => {
          const end = document.documentElement.clientWidth;
          const texts = [...el.querySelectorAll<HTMLElement>('p, li, h2, a, button')].filter((t) => t.checkVisibility());
          const out = texts.filter((t) => { const b = t.getBoundingClientRect(); return b.left < 0 || b.right > end + 0.5; }).map((t) => t.innerText);
          const name = el.querySelector<HTMLElement>('.type-gradient')!;
          if (name.offsetWidth > name.parentElement!.clientWidth) out.push(`the name: ${name.offsetWidth} of ${name.parentElement!.clientWidth}`);
          if (document.documentElement.scrollWidth > end) out.push('the page scrolls sideways');
          return out;
        });
        expect(wrong, `${path} at ${width}`).toEqual([]);
      }
    }
  });
});

test.describe('motion', () => {
  const running = (page: Page) => foot(page).evaluate((el) => el.getAnimations({ subtree: true }).filter((a) => a.playState === 'running').length);

  test.describe('normally', () => {
    test.use({ reducedMotion: 'no-preference' });

    test('a line grows under a link, a profile turns into an arrow, and both go back', async ({ page }) => {
      await page.goto('/');
      const link = nav(page).getByRole('link', { name: 'Experience' });
      const line = () => link.locator('.footer-word').evaluate((el) => parseFloat(getComputedStyle(el).backgroundSize));
      await link.scrollIntoViewIfNeeded();
      expect(await line()).toBe(0);
      // Again and again, because the groups are still moving in at first.
      const pointAt = (target: Locator, done: () => Promise<void>) => expect(async () => {
        await target.hover();
        await page.waitForTimeout(450);
        await done();
      }).toPass();
      await pointAt(link, async () => expect(await line()).toBe(100));
      const profile = nav(page).getByRole('link', { name: /^GitHub/ });
      const arrow = profile.locator('.footer-chip svg').last();
      await expect(arrow).toHaveCSS('opacity', '0');
      await pointAt(profile, () => expect(arrow).toHaveCSS('opacity', '1', { timeout: 500 }));
      await expect.poll(line).toBe(0);
      await page.mouse.move(5, 5);
      await expect(arrow).toHaveCSS('opacity', '0');
    });

    test('the particles float only while the footer is on the screen', async ({ page }) => {
      await page.goto('/');
      await expect.poll(() => running(page)).toBe(0);
      await toTop(page).scrollIntoViewIfNeeded();
      await expect.poll(() => running(page)).toBeGreaterThan(5);
      await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
      await expect.poll(() => running(page)).toBe(0);
    });
  });

  test('nothing moves for people who prefer less motion', async ({ page }) => {
    await page.goto('/');
    await toTop(page).scrollIntoViewIfNeeded();
    await expect(foot(page)).toHaveAttribute('data-live');
    await page.waitForTimeout(400);
    expect(await running(page)).toBe(0);
  });
});
