import type { Page } from '@playwright/test';
import { agentDetails } from '../src/data/agents.ts';
import { agentCount, agentPhases, agentRequests } from '../src/data/ai.ts';
import { expect, test } from './helpers.ts';

const names = [...agentPhases.flatMap((p) => p.agents), 'Coordinator'];
const card = (page: Page) => page.getByRole('tooltip');
const canvas = (page: Page) => page.locator('#ai canvas');
const agents = (page: Page) => page.getByRole('listbox', { name: 'Agents in the network' });

const openNetwork = async (page: Page) => {
  await page.goto('/');
  await canvas(page).evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
};
/** Visits places all over the drawing until `done` says that it is enough. */
const visit = async (page: Page, go: (x: number, y: number) => Promise<void>, done: () => Promise<boolean>) => {
  for (const down of [0.5, 0.4, 0.6, 0.3, 0.7]) {
    for (const across of [0.5, 0.36, 0.64, 0.28, 0.72, 0.42, 0.58]) {
      const box = (await canvas(page).boundingBox())!;
      await go(box.x + box.width * across, box.y + box.height * down);
      if (await done()) return;
    }
  }
};
const insideScreen = async (page: Page) => {
  const box = (await card(page).boundingBox())!;
  const { width, height } = page.viewportSize()!;
  return box.x >= 0 && box.y >= 0 && box.x + box.width <= width && box.y + box.height <= height;
};

test('every agent has its own card text', () => {
  expect(Object.keys(agentDetails).sort()).toEqual([...names].sort());
  expect(names).toHaveLength(agentCount);
  for (const field of ['does', 'impact'] as const) expect(new Set(names.map((n) => agentDetails[n][field])).size, field).toBe(names.length);
});

for (const [width, height] of [[1440, 900], [1024, 768], [390, 844], [844, 390]]) {
  test(`the arrow keys reach every agent, and each card fits a ${width} x ${height} screen`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await openNetwork(page);
    // From the last request to the network with the Tab key, as a visitor would.
    await page.getByRole('radio', { name: agentRequests.at(-1)!.request }).focus();
    await page.keyboard.press('Tab');
    await expect(agents(page)).toBeFocused();
    const seen = new Set<string>();
    for (let i = 0; i < names.length; i++) {
      const name = (await page.locator('[role="option"][aria-selected="true"]').textContent())!;
      seen.add(name);
      await expect(card(page)).toContainText(agentDetails[name].does);
      await expect(card(page)).toContainText(agentDetails[name].reports.join(''));
      expect(await card(page).textContent(), 'no invented results').not.toMatch(/\d+ ?%/);
      await expect.poll(() => insideScreen(page), { message: name }).toBe(true);
      await page.keyboard.press('ArrowRight');
    }
    expect([...seen].sort()).toEqual([...names].sort());
    await page.keyboard.press('Escape');
    await expect(card(page)).toBeHidden();
  });
}

test.describe('with a mouse', () => {
  test.use({ reducedMotion: 'no-preference' });

  test('pointing at agents opens their cards, and leaving closes the last one', async ({ page }) => {
    await openNetwork(page);
    const seen = new Set<string>();
    await visit(page, (x, y) => page.mouse.move(x, y, { steps: 6 }), async () => {
      if (await card(page).isVisible()) seen.add((await page.locator('.agent-card .type-gradient').textContent())!);
      return seen.size >= 4;
    });
    expect(seen.size).toBeGreaterThanOrEqual(4);
    await expect(page.locator('html')).toHaveAttribute('data-cursor', /link|card/);
    await page.mouse.move(5, 400);
    await expect(card(page)).toBeHidden();
  });

  test('the card lets the mouse through', async ({ page }) => {
    await openNetwork(page);
    await visit(page, (x, y) => page.mouse.move(x, y), () => card(page).isVisible());
    await expect(card(page)).toHaveCSS('pointer-events', 'none');
  });
});

test.describe('on a phone', () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 }, reducedMotion: 'no-preference' });

  test('a tap opens a card that can be closed again', async ({ page }) => {
    await openNetwork(page);
    const open = async () => {
      await visit(page, (x, y) => page.touchscreen.tap(x, y), () => card(page).isVisible());
      await expect(card(page)).toBeVisible();
      await expect.poll(() => insideScreen(page)).toBe(true);
    };
    await open();
    await card(page).getByRole('button', { name: 'Close' }).tap();
    await expect(card(page)).toBeHidden();
    await open();
    await page.touchscreen.tap(195, 40);
    await expect(card(page)).toBeHidden();
  });
});
