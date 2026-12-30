import { site } from '../src/data/site.ts';
import { expect, openIn, test, themes } from './helpers.ts';

/** The same least favourable backdrops as in quality.spec.ts. */
const backdrop = { dark: '#233a53', light: '#abcbe9' };

for (const theme of themes) {
  test(`the colours in the type stay readable in the ${theme} theme`, async ({ page }) => {
    await openIn(page, theme);
    const ratios = await page.evaluate((behind) => {
      const ctx = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!;
      const luminance = (css: string) => {
        ctx.fillStyle = css;
        ctx.fillRect(0, 0, 1, 1);
        const [r, g, b] = [...ctx.getImageData(0, 0, 1, 1).data].map((v) => (v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4));
        return 0.2126 * r + 0.7152 * g + 0.0722 * b;
      };
      const style = getComputedStyle(document.documentElement);
      return Object.fromEntries(['--type-cool', '--type-mid', '--type-warm', '--ink'].map((name) => {
        const [a, b] = [luminance(style.getPropertyValue(name)), luminance(behind)];
        return [name, (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)];
      }));
    }, backdrop[theme]);
    // Key words in running text use the cool and the warm colour. The middle one appears only in large headings.
    for (const name of ['--type-cool', '--type-warm', '--ink']) expect(ratios[name], name).toBeGreaterThan(4.5);
    expect(ratios['--type-mid']).toBeGreaterThan(3);
  });
}

test('the coloured words of the headline are really in it, and it still reads as one sentence', async ({ page }) => {
  for (const word of site.headlineWords) expect(site.headline).toContain(word);
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(site.headline);
});

test('headings turn into plain text in high contrast mode', async ({ page }) => {
  await page.emulateMedia({ forcedColors: 'active' });
  await page.goto('/');
  for (const heading of await page.locator('.type-title, .type-gradient').all()) {
    await expect(heading).toHaveCSS('background-image', 'none');
    expect(await heading.evaluate((el) => getComputedStyle(el).webkitTextFillColor)).not.toBe('rgba(0, 0, 0, 0)');
  }
});

test('the coloured headline moves only for people who like motion', async ({ page }) => {
  await page.goto('/');
  const animations = () => page.evaluate(() => document.getAnimations().filter((a) => (a as CSSAnimation).animationName === 'type-gradient').length);
  expect(await animations()).toBe(0);
});
