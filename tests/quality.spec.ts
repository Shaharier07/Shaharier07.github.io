import { site } from '../src/data/site.ts';
import { expect, openIn, pages, test, themes } from './helpers.ts';

/** Glass is see-through. These are the least favourable colours the page's lights can put behind it with the mouse on it, taken from screenshots. */
const behindGlass = { dark: '#233a53', light: '#abcbe9' };

for (const theme of themes) {
  for (const path of pages) {
    test(`${path} is readable, named and in order in the ${theme} theme`, async ({ page }) => {
      await openIn(page, theme, path);
      const found = await page.evaluate((backdrop) => {
        const ctx = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!;
        const read = (css: string) => {
          ctx.clearRect(0, 0, 1, 1);
          ctx.fillStyle = css;
          ctx.fillRect(0, 0, 1, 1);
          const [r, g, b, a] = ctx.getImageData(0, 0, 1, 1).data;
          return [r, g, b, a / 255];
        };
        const luminance = (rgb: number[]) => {
          const [r, g, b] = rgb.map((v) => (v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4));
          return 0.2126 * r + 0.7152 * g + 0.0722 * b;
        };
        const faint: string[] = [];
        let texts = 0;
        for (const el of document.body.querySelectorAll('*')) {
          const text = [...el.childNodes].filter((n) => n.nodeType === Node.TEXT_NODE).map((n) => n.textContent!.trim()).join('');
          if (!text || el.closest('[aria-hidden="true"], script, style') || !el.checkVisibility()) continue;
          const layers: number[][] = [];
          for (let node: Element | null = el; node && node !== document.body; node = node.parentElement) {
            layers.unshift(read(getComputedStyle(node).backgroundColor));
          }
          const behind = layers.reduce((under, [r, g, b, a]) => [r, g, b].map((v, i) => under[i] + (v - under[i]) * a), read(backdrop).slice(0, 3));
          const style = getComputedStyle(el);
          const [a, b] = [luminance(read(style.color).slice(0, 3)), luminance(behind)];
          const ratio = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
          const size = parseFloat(style.fontSize);
          texts += 1;
          if (ratio < (size >= 24 || (size >= 18.66 && Number(style.fontWeight) >= 700) ? 3 : 4.5)) faint.push(`${ratio.toFixed(2)} ${text.slice(0, 40)}`);
        }
        const unnamed = [...document.querySelectorAll<HTMLElement>('a[href], button, input, textarea, select, img')]
          .filter((el) => !(el instanceof HTMLImageElement ? el.hasAttribute('alt')
            : el.getAttribute('aria-label')?.trim() || el.textContent?.trim() || (el as HTMLInputElement).labels?.length))
          .map((el) => el.outerHTML.slice(0, 80));
        const levels = [...document.querySelectorAll('h1, h2, h3, h4, h5, h6')].map((h) => Number(h.tagName[1]));
        return { texts, faint, unnamed, titles: levels.filter((l) => l === 1).length, skipped: levels.filter((l, i) => i > 0 && l > levels[i - 1] + 1).length };
      }, behindGlass[theme]);
      expect(found.texts).toBeGreaterThan(5);
      expect(found).toMatchObject({ faint: [], unnamed: [], titles: 1, skipped: 0 });
    });
  }
}

test('the resume button leads to a real PDF', async ({ page, request }) => {
  await page.goto('/');
  const answer = await request.get((await page.getByRole('link', { name: 'Download Resume' }).getAttribute('href'))!);
  expect(answer.headers()['content-type']).toContain('pdf');
  expect((await answer.body()).subarray(0, 5).toString()).toBe('%PDF-');
  expect(answer.url()).toContain(site.resumeFile);
});

test('the self-test panel and the certifications section stay removed', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByText(/tested in your browser|checks passed|certifications/i)).toHaveCount(0);
});
