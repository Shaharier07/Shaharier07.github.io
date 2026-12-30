import type { Page } from '@playwright/test';
import { expect, mainMenu, openIn, pages, test, textIsLight, themeButton, themes, type Theme } from './helpers.ts';

const widths = [320, 360, 390, 768, 1024, 1280, 1440, 1920];

test.describe('theme', () => {
  test.use({ colorScheme: 'light' });

  const expectTheme = async (page: Page, theme: Theme) => {
    await expect(page.locator('html')).toHaveCSS('color-scheme', theme);
    await expect.poll(() => textIsLight(page.locator('body'))).toBe(theme === 'dark');
  };

  test('is dark at first, even when the system prefers light', async ({ page }) => {
    await page.goto('/');
    await expectTheme(page, 'dark');
  });

  test('switches to light, and stays light after a reload and on other pages', async ({ page }) => {
    await page.goto('/');
    await themeButton(page).click();
    await expectTheme(page, 'light');
    await expect(themeButton(page)).toHaveAccessibleName('Switch to dark theme');

    await page.reload();
    await expectTheme(page, 'light');
    await page.goto(pages[1]);
    await expectTheme(page, 'light');

    await themeButton(page).click();
    await expectTheme(page, 'dark');
  });

  test('the browser bar gets the colour of the theme', async ({ page }) => {
    const colour = () => page.locator('meta[name="theme-color"]').getAttribute('content');
    await page.goto('/');
    const dark = await colour();
    await themeButton(page).click();
    await expect.poll(colour).not.toBe(dark);
    const light = await colour();
    await page.reload();
    expect(await colour()).toBe(light);
    await themeButton(page).click();
    await expect.poll(colour).toBe(dark);
  });
});

/** What makes the page scroll sideways, and text that is cut off at the side or runs clearly out of its own box. */
const tooWide = (page: Page) =>
  page.evaluate(() => {
    const found: string[] = [];
    const root = document.documentElement;
    if (root.scrollWidth > root.clientWidth) found.push(`the page is ${root.scrollWidth} px wide`);

    const texts = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    while (texts.nextNode()) {
      const el = texts.currentNode.parentElement!;
      const words = texts.currentNode.textContent!.trim();
      const screenReaderOnly = el.closest('.sr-only') !== null;
      if (!words || screenReaderOnly || !el.checkVisibility()) continue;
      const name = `"${words.slice(0, 40)}"`;
      const range = document.createRange();
      range.selectNodeContents(texts.currentNode);
      const text = range.getBoundingClientRect();

      let frame: HTMLElement | null = el;
      while (frame && getComputedStyle(frame).overflowX === 'visible') frame = frame.parentElement;
      const scrolls = frame && ['auto', 'scroll'].includes(getComputedStyle(frame).overflowX);
      if (frame && !scrolls) {
        const edge = frame.getBoundingClientRect();
        const hidden = Math.max(text.right - edge.right, edge.left - text.left);
        if (hidden > 1) found.push(`${name} is cut off by ${Math.round(hidden)} px`);
      }

      const block = el.closest<HTMLElement>('p, li, td, th, dt, dd, h1, h2, h3, h4, label, button')!;
      const over = block ? text.right - block.getBoundingClientRect().right : 0;
      // A few pixels disappear in the padding around the text.
      if (!scrolls && over > 12) found.push(`${name} runs ${Math.round(over)} px out of its box`);
    }
    return found;
  });

for (const theme of themes) {
  for (const path of pages) {
    test(`${path} fits every screen width in the ${theme} theme`, async ({ page }) => {
      await openIn(page, theme, path);
      for (const width of widths) {
        await page.setViewportSize({ width, height: 900 });
        expect.soft(await tooWide(page), `at ${width} px`).toEqual([]);
      }
    });
  }
}

/** The lowest contrast between each header link and what is really painted behind it at this scroll position. */
async function headerContrast(page: Page) {
  const header = (await page.getByRole('banner').boundingBox())!;
  const picture = (await page.screenshot({ clip: header })).toString('base64');
  return mainMenu(page).getByRole('link').evaluateAll(async (links, { picture, header }) => {
    const image = new Image();
    image.src = `data:image/png;base64,${picture}`;
    await image.decode();
    const canvas = new OffscreenCanvas(image.width, image.height).getContext('2d')!;
    canvas.drawImage(image, 0, 0);
    const luminance = (rgb: number[]) => {
      const [r, g, b] = rgb.map((v) => (v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4));
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    };
    return links.map((link) => {
      const box = link.getBoundingClientRect();
      const text = luminance((link as HTMLElement).dataset.colour!.match(/[\d.]+/g)!.slice(0, 3).map(Number));
      const ratios = [0, 0.25, 0.5, 0.75, 1].map((part) => {
        const x = Math.round(box.x - header.x + box.width * part);
        const behind = luminance([...canvas.getImageData(x, Math.round(header.height / 2), 1, 1).data].slice(0, 3));
        return (Math.max(text, behind) + 0.05) / (Math.min(text, behind) + 0.05);
      });
      return { link: link.textContent, contrast: Math.min(...ratios) };
    });
  }, { picture, header });
}

for (const theme of themes) {
  test(`the header stays readable over everything that scrolls under it in the ${theme} theme`, async ({ page }) => {
    await openIn(page, theme);
    // Remember the text colour, then hide the text so that only its background is in the picture.
    await mainMenu(page).getByRole('link').evaluateAll((links) =>
      (links as HTMLElement[]).forEach((link) => {
        link.dataset.colour = getComputedStyle(link).color;
        // At once: links normally fade from one colour to the next.
        link.style.transition = 'none';
        link.style.setProperty('color', 'transparent', 'important');
      }));
    const end = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
    const tooFaint: string[] = [];
    for (let y = 0; y < end; y += 150) {
      await page.evaluate((top) => scrollTo(0, top), y);
      for (const { link, contrast } of await headerContrast(page)) {
        if (contrast < 4.5) tooFaint.push(`${link} at ${y} px: ${contrast.toFixed(1)}:1`);
      }
    }
    expect(tooFaint).toEqual([]);
  });
}
