import type { Page } from '@playwright/test';
import { site } from '../src/data/site.ts';
import { expect, test } from './helpers.ts';

/** Every row of the contact section as it is on the screen, with the hub of the form and the ends of the lines. */
const measure = (page: Page) =>
  page.locator('.reach').evaluate((reach) => {
    const middle = (el: Element) => {
      const { left, right, top, bottom, width, height } = el.getBoundingClientRect();
      return { x: (left + right) / 2, y: (top + bottom) / 2, left, right, top, bottom, width, height };
    };
    // On phones all of them lie on the trunk, also the one that is lit.
    const trunk = reach.querySelector('.reach-trunk');
    const lines = [...reach.querySelectorAll<SVGPathElement>(trunk ? '.reach-trunk' : '.reach-lines .flow-line')].map((path) => {
      const screen = path.getScreenCTM()!;
      return Array.from({ length: 101 }, (_, i) => {
        const { x, y } = path.getPointAtLength((path.getTotalLength() * i) / 100).matrixTransform(screen);
        return { x, y };
      });
    });
    return {
      rows: [...reach.querySelectorAll('.reach-way')].map((way) => ({
        label: middle(way.querySelector('dt')!), text: middle(way.querySelector('.reach-text')!), icon: middle(way.querySelector('.reach-node')!),
      })),
      hub: middle(reach.querySelector('.link-hub')!),
      form: middle(reach.querySelector('form')!),
      email: middle(reach.querySelector('#contact-email')!),
      lines,
    };
  });
const gaps = (values: number[]) => values.slice(1).map((v, i) => Math.round((v - values[i]) * 10) / 10);
const ready = async (page: Page) => {
  await page.goto('/#contact');
  await expect(page.locator('.reach-lines')).toHaveCount(1);
  await page.evaluate(() => document.fonts.ready);
};

for (const width of [320, 390, 600, 768, 820, 1024, 1305, 1440, 1920]) {
  test(`every contact icon is level with its text at ${width} px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await ready(page);
    const { rows, hub, form, email, lines } = await measure(page);
    expect(rows).toHaveLength(site.phone ? 5 : 4);
    for (const { label, text, icon } of rows) {
      expect(Math.abs(icon.y - text.y), 'the icon and its text share one line').toBeLessThanOrEqual(0.5);
      expect(Math.abs(icon.x - rows[0].icon.x), 'the icons share one column').toBeLessThanOrEqual(0.5);
      expect([icon.width, icon.height].map(Math.round), 'the icons are equally large').toEqual([44, 44]);
      expect(label.bottom, 'the label is above its text').toBeLessThanOrEqual(text.top + 1);
      expect(Math.abs(label.left - text.left), 'the label starts where its text starts').toBeLessThanOrEqual(0.5);
      expect(icon.left >= text.right || icon.right <= text.left, 'the icon does not cover the text').toBe(true);
    }
    expect(new Set(gaps(rows.map((row) => row.icon.y))).size, 'the icons stand at equal distances').toBe(1);
    expect(form.right).toBeLessThanOrEqual(width);

    if (width < 768) {
      // One line runs down through the icons to the hub at the top of the form.
      expect(Math.abs(hub.x - rows[0].icon.x)).toBeLessThanOrEqual(0.5);
      expect(Math.abs(hub.y - form.top)).toBeLessThanOrEqual(1);
      expect(lines).toHaveLength(1);
    } else {
      expect(Math.abs(hub.y - email.y), 'the hub is level with the email field').toBeLessThanOrEqual(1);
      expect(Math.abs(hub.x - form.left), 'the hub is on the edge of the form').toBeLessThanOrEqual(1);
      if (rows.length === 5) expect(Math.abs(hub.y - rows[2].icon.y), 'the lines spread evenly up and down').toBeLessThanOrEqual(1);
      expect(lines).toHaveLength(rows.length);
    }
    for (const [i, line] of lines.entries()) {
      const { x, y } = line.at(-1)!;
      expect(Math.hypot(x - hub.x, y - hub.y), 'the line ends in the middle of the hub').toBeLessThanOrEqual(1);
      const { icon } = rows[i];
      expect(Math.min(...line.map((p) => Math.hypot(p.x - icon.x, p.y - icon.y))), 'the line goes through the middle of its icon').toBeLessThanOrEqual(3);
      for (const { text, label } of rows) {
        for (const box of [text, label]) {
          expect(line.some((p) => p.x > box.left && p.x < box.right && p.y > box.top && p.y < box.bottom), 'no line crosses a text').toBe(false);
        }
      }
    }
  });
}

test('the icons stay level with their texts when the text size and the content change', async ({ page }) => {
  await ready(page);
  await page.addStyleTag({ content: 'html { font-size: 22px !important; }' });
  // The browser refuses to copy, so a message appears under the email address.
  await page.evaluate(() => Object.assign(navigator.clipboard, { writeText: () => Promise.reject(new Error('blocked')) }));
  await page.getByRole('button', { name: 'Copy address' }).click();
  await expect(page.getByText('The browser blocked copying')).toBeVisible();
  await expect(async () => {
    const { rows, hub, lines } = await measure(page);
    for (const [i, { text, icon }] of rows.entries()) {
      expect(Math.abs(icon.y - text.y)).toBeLessThanOrEqual(0.5);
      expect(Math.min(...lines[i].map((p) => Math.hypot(p.x - icon.x, p.y - icon.y))), 'the lines have followed').toBeLessThanOrEqual(3);
      expect(Math.hypot(lines[i].at(-1)!.x - hub.x, lines[i].at(-1)!.y - hub.y)).toBeLessThanOrEqual(1);
    }
  }).toPass({ timeout: 5000 });
});

test('LinkedIn and GitHub have their own logos and lead to the right profiles', async ({ page }) => {
  await page.goto('/');
  const shape = (selector: string) => page.locator(selector).first().locator('path').first().getAttribute('d');
  for (const [name, href] of [['LinkedIn', site.linkedin], ['GitHub', site.github]]) {
    const link = page.locator('#contact').getByRole('link', { name });
    await expect(link).toHaveAttribute('href', href);
    await expect(link).toHaveAttribute('target', '_blank');
    expect(await shape(`#contact .reach-${name.toLowerCase()} .reach-node svg`)).toBe(await shape(`#home a[href="${href}"] svg`));
  }
});
