import type { Locator } from '@playwright/test';
import { marketLinks, marketParts, marketSteps, testingAreas } from '../src/data/marketplace.ts';
import { projects } from '../src/data/projects.ts';
import { expect, test, textIsLight } from './helpers.ts';

const market = projects.find((p) => p.illustration === 'marketplace')!;
const stories = projects.filter((p) => p.stages);
const withoutTesting = (name: string) => name.replace(' Testing', '');

test('the projects stand in order, and each shows its facts without any interaction', async ({ page }) => {
  await page.goto('/');
  const entries = page.locator('#projects').getByRole('article');
  await expect(entries.getByRole('heading', { level: 3 })).toHaveText(projects.map((p) => p.title));
  for (const [i, p] of projects.entries()) {
    const entry = entries.nth(i);
    for (const text of [p.summary, p.role, ...p.scope, p.technologies.join(', ')].filter(Boolean)) {
      await expect(entry.getByText(text, { exact: true }).filter({ visible: true }).first(), `${p.slug}: ${text}`).toBeVisible();
    }
    for (const link of p.links) await expect(entry.locator(`a[href="${link.href}"]`)).toContainText(link.label);
  }
});

test('names that the drawings share with the texts are spelled the same', () => {
  for (const p of stories) expect(p.stages!.flatMap((s) => s.scope ?? []).filter((s) => !p.scope.includes(s)), p.slug).toEqual([]);
  const parts = marketParts.map((p) => p.id);
  const used = [...marketLinks.flat(), ...marketSteps.flatMap((s) => [s.part, ...s.route]), ...testingAreas.flatMap((a) => a.covers), ...marketParts.flatMap((p) => p.route)];
  expect(used.filter((id) => !parts.includes(id))).toEqual([]);
  // Every way runs along connections that are drawn.
  const joined = (a: string, b: string) => marketLinks.some((l) => l.includes(a as never) && l.includes(b as never));
  for (const { route } of [...marketParts, ...marketSteps]) for (let i = 1; i < route.length; i++) expect(joined(route[i - 1], route[i]), `${route}`).toBe(true);
});

for (const p of stories) {
  test(`choosing a stage of ${p.title} shows its text and lights its scope`, async ({ page }) => {
    await page.goto('/');
    const entry = page.locator('#projects').getByRole('article').filter({ has: page.getByRole('heading', { name: p.title }) });
    const lit = entry.locator('.scope-item[data-lit="true"]');
    for (const stage of [...p.stages!.slice(1, 4), p.stages![0]]) {
      await entry.getByRole('button', { name: stage.name }).first().click();
      await expect(entry.getByRole('button', { pressed: true })).toHaveText(new RegExp(stage.name));
      await expect(entry.getByText(stage.text).filter({ visible: true }).first()).toBeVisible();
      await expect(lit).toHaveText(p.scope.filter((s) => stage.scope?.includes(s)));
    }
  });

  test(`the page of ${p.title} shows the text of every stage`, async ({ page }) => {
    await page.goto(`/projects/${p.slug}`);
    for (const stage of p.stages!) await expect(page.getByText(stage.text).filter({ visible: true }).first(), stage.name).toBeVisible();
    const last = p.stages!.at(-1)!;
    const button = page.getByRole('button', { name: last.name }).last();
    await button.click();
    await expect(button).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByRole('button', { pressed: true })).toHaveCount(1);
  });
}

test.describe('the marketplace', () => {
  const connected = (id: string) => marketLinks.filter((l) => l.includes(id as never)).flat().filter((x) => x !== id).map((x) => marketParts.find((p) => p.id === x)!.name);
  const detail = (scene: Locator) => scene.getByTestId('market-detail').filter({ visible: true });

  for (const path of ['/', `/projects/${market.slug}`]) {
    test(`on ${path}: a chosen part shows what it does, its neighbours and its testing areas`, async ({ page }) => {
      await page.goto(path);
      const scene = page.locator('.market');
      const parts = scene.getByRole('group', { name: 'Parts of the marketplace' });
      await expect(parts.getByRole('radio')).toHaveCount(marketParts.length);
      for (const p of marketParts) {
        await parts.getByRole('radio', { name: p.name }).click({ force: true });
        await expect(detail(scene)).toHaveCount(1);
        for (const text of [p.text, ...connected(p.id), ...testingAreas.filter((a) => a.covers.includes(p.id)).map((a) => withoutTesting(a.name))]) {
          await expect(detail(scene)).toContainText(text);
        }
        await expect(parts.locator('li[data-on="true"]')).toHaveCount(connected(p.id).length + 1);
      }
    });
  }

  test('the parts follow the arrow keys, and a step can be chosen', async ({ page }) => {
    await page.goto('/');
    const scene = page.locator('.market');
    const part = (name: string) => scene.getByRole('radio', { name });
    await part(marketParts[0].name).focus();
    await page.keyboard.press('ArrowDown');
    await expect(part(marketParts[1].name)).toBeChecked();
    await expect(detail(scene)).toContainText(marketParts[1].text);

    const steps = scene.getByRole('list', { name: 'The way of an order' }).getByRole('button');
    await expect(steps).toHaveCount(marketSteps.length);
    for (const [i, step] of marketSteps.entries()) {
      await steps.nth(i).click();
      await expect(detail(scene)).toContainText(`Step ${i + 1} of ${marketSteps.length}: ${step.text}`);
      await expect(steps.nth(i)).toHaveAttribute('aria-pressed', 'true');
    }
  });

  test('pointing at a part previews it, and leaving goes back to the chosen one', async ({ page }) => {
    await page.goto('/');
    const scene = page.locator('.market');
    const [first, , , other] = marketParts;
    await scene.getByRole('radio', { name: first.name }).check({ force: true });
    await scene.getByRole('radio', { name: other.name }).hover({ force: true });
    await expect(detail(scene)).toContainText(other.text);
    await scene.getByText('Choose a part').hover();
    await expect(detail(scene)).toContainText(first.text);
  });

  test('a testing area lights the parts it covers', async ({ page }) => {
    await page.goto('/');
    const scene = page.locator('.market');
    await scene.getByRole('radio', { name: 'Testing', exact: true }).check();
    const areas = scene.getByRole('group', { name: 'Testing areas' });
    await expect(areas.getByRole('radio')).toHaveCount(12);
    for (const area of testingAreas) {
      await areas.getByRole('radio', { name: area.name }).check();
      await expect(detail(scene)).toContainText(area.text);
      await expect(scene.locator('.market-parts li[data-on="true"]')).toHaveCount(area.covers.length);
    }
    await scene.getByRole('radio', { name: 'Marketplace', exact: true }).check();
    await expect(detail(scene)).toContainText('Connected with');
  });

  test('the admin panel opens safely in a new tab, from the home page and from the project page', async ({ page }) => {
    const { href } = market.links.find((l) => l.button)!;
    for (const path of ['/', `/projects/${market.slug}`]) {
      await page.goto(path);
      const link = page.getByRole('link', { name: 'Explore Admin Panel' });
      await expect(link).toHaveCount(1);
      await expect(link).toHaveAttribute('href', href);
      await expect(link).toHaveAttribute('target', '_blank');
      await expect(link).toHaveAttribute('rel', /noopener/);
    }
  });

  test.describe('on a phone', () => {
    test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

    test('the details open right below the part that was tapped', async ({ page }) => {
      await page.goto('/');
      const scene = page.locator('.market');
      const row = (name: string) => scene.locator('.market-parts li').filter({ has: page.getByRole('radio', { name }) });
      for (const p of [marketParts[4], marketParts[1]]) {
        await row(p.name).locator('label').tap();
        await expect(detail(scene)).toHaveCount(1);
        await expect(row(p.name).getByTestId('market-detail')).toContainText(p.text);
        await expect(row(p.name).locator('label')).toBeInViewport();
      }
      await scene.locator('label').filter({ hasText: /^Testing$/ }).tap();
      await scene.locator('.market-areas label').filter({ hasText: 'Payment Gateway' }).tap();
      await expect(detail(scene)).toContainText(testingAreas.find((a) => a.id === 'gateway')!.text);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
    });
  });
});

test.describe('with motion', () => {
  test.use({ reducedMotion: 'no-preference' });

  test('a story runs by itself until the visitor chooses', async ({ page }) => {
    await page.goto('/');
    const scene = page.locator('.market');
    const steps = scene.getByRole('list', { name: 'The way of an order' }).getByRole('button');
    const now = () => steps.evaluateAll((all) => all.findIndex((b) => b.getAttribute('aria-pressed') === 'true'));
    await scene.scrollIntoViewIfNeeded();
    await expect.poll(now, { timeout: 12000 }).toBeGreaterThan(0);
    await steps.nth(5).click();
    await page.mouse.move(2, 2);
    await page.waitForTimeout(4500);
    expect(await now()).toBe(5);
  });
});

test('without motion no story runs by itself', async ({ page }) => {
  await page.goto('/');
  const scene = page.locator('.market');
  await scene.scrollIntoViewIfNeeded();
  await page.waitForTimeout(4500);
  await expect(scene.getByRole('button', { pressed: true })).toHaveText(new RegExp(marketSteps[0].text));
});

test('the checkout drawing changes language, direction, theme and size', async ({ page }) => {
  const project = projects.find((p) => p.details.some((d) => d.drawing === 'conditions'))!;
  await page.goto(`/projects/${project.slug}`);
  const card = page.getByRole('article').filter({ has: page.getByTestId('condition-screen') });
  await expect(card).toHaveCount(1);
  await expect(card).toContainText(project.title);
  const screen = card.getByTestId('condition-screen');
  const choose = (name: string) => card.getByRole('radio', { name, exact: true }).check();

  await choose('Arabic');
  await expect(screen).toHaveAttribute('dir', 'rtl');
  await expect(screen).toHaveAttribute('lang', 'ar');
  const arabic = await screen.innerText();
  await choose('English');
  await expect(screen).toHaveAttribute('dir', 'ltr');
  await expect(screen).not.toHaveText(arabic);
  await choose('Bangla');
  await expect(screen).toHaveAttribute('lang', 'bn');

  await choose('Light');
  await expect.poll(() => textIsLight(screen)).toBe(false);
  await choose('Dark');
  await expect.poll(() => textIsLight(screen)).toBe(true);

  const width = async () => (await screen.boundingBox())!.width;
  await choose('Phone');
  const phone = await width();
  await choose('Desktop');
  await expect.poll(width).toBeGreaterThan(phone);
});
