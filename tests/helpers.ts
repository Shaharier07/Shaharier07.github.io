import { test as base, expect, type Locator, type Page } from '@playwright/test';
import saved from '../src/data/github.json' with { type: 'json' };
import { site } from '../src/data/site.ts';
import { routes } from '../src/seo.ts';

export { expect };

export const themes = ['dark', 'light'] as const;
export type Theme = (typeof themes)[number];

/** Every page of the site, including the one shown for an unknown address. */
export const unknownPage = '/an-address-that-does-not-exist';
export const pages = [...routes, unknownPage];

const repo = (name: string, more: object = {}) => ({
  name,
  html_url: `${site.github}/${name}`,
  description: null,
  language: 'TypeScript',
  pushed_at: '2026-01-15T08:00:00Z',
  fork: false,
  ...more,
});

/** What the fake GitHub answers: the saved repositories, one new one, and two that the site should leave out. */
export const newRepo = 'only-in-the-live-answer';
export const forkedRepo = 'forked-from-someone-else';
export const gitHubAnswer = [
  ...saved.repos.map((r) => ({ ...r, fork: false })),
  repo(newRepo),
  repo(forkedRepo, { fork: true }),
  repo(site.githubUser),
];

/** The normal Playwright test, except that nothing ever leaves this computer and GitHub is played by the list above. */
export const test = base.extend({
  context: async ({ context, baseURL }, use) => {
    await context.route((url) => url.origin !== new URL(baseURL!).origin, (route) => route.abort());
    await context.route('https://api.github.com/**', (route) =>
      route.fulfill({ json: gitHubAnswer, headers: { 'access-control-allow-origin': '*' } }));
    await use(context);
  },
});

/** Opens a page as a visitor who chose this theme on an earlier visit. */
export async function openIn(page: Page, theme: Theme, path = '/') {
  await page.addInitScript((t) => localStorage.setItem('theme', t), theme);
  await page.goto(path);
  await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
}

export const mainMenu = (page: Page) => page.getByRole('navigation', { name: 'Main' });
export const themeButton = (page: Page) => page.getByRole('button', { name: /switch to (dark|light) theme/i });

/** The section has scrolled to just below the sticky header, or as near as the end of the page allows. */
export async function expectScrolledTo(page: Page, section: Locator) {
  await expect(async () => {
    const header = (await page.getByRole('banner').boundingBox())!;
    const headerEnd = header.y + header.height;
    const { top, atEnd } = await section.evaluate((el) => ({
      top: el.getBoundingClientRect().top,
      atEnd: Math.ceil(scrollY + innerHeight) >= document.documentElement.scrollHeight,
    }));
    expect(top).toBeGreaterThanOrEqual(headerEnd - 1);
    if (!atEnd) expect(top).toBeLessThan(headerEnd + 60);
    else expect(top).toBeLessThan(page.viewportSize()!.height / 2);
  }).toPass({ timeout: 5000 });
}

/** Whether the text is light, as on a dark background, or dark. No exact colours, so a new design keeps the tests. */
export const textIsLight = (element: Locator) =>
  element.evaluate((el) => {
    const pixel = document.createElement('canvas').getContext('2d')!;
    pixel.fillStyle = getComputedStyle(el).color;
    pixel.fillRect(0, 0, 1, 1);
    const [r, g, b] = pixel.getImageData(0, 0, 1, 1).data;
    return (r + g + b) / 3 > 128;
  });

/** Collects everything the browser complains about: script errors, hydration errors and console errors. */
export function watchForErrors(page: Page) {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(`Page error: ${error.message}`));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(`Console error: ${message.text()} ${message.location().url}`);
  });
  return errors;
}
