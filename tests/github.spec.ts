import type { Page } from '@playwright/test';
import saved from '../src/data/github.json' with { type: 'json' };
import { repoNotes } from '../src/data/repositories.ts';
import { expect, forkedRepo, newRepo, test } from './helpers.ts';

const testingRepos = saved.repos.filter((r) => repoNotes[r.name]?.testing).map((r) => r.name);

test('shows the live list when GitHub answers', async ({ page }) => {
  await page.goto('/');
  const section = page.locator('#github');
  await expect(page.getByTestId('github-source')).toContainText('Live from GitHub');

  // One more than the saved list: forks and the profile repository are left out.
  await section.getByText(`All ${saved.repos.length + 1} repositories`).click();
  await expect(section.getByRole('heading', { level: 3 })).toHaveCount(saved.repos.length + 1);
  await expect(section.getByRole('link', { name: newRepo })).toBeVisible();
  await expect(section.getByRole('link', { name: forkedRepo })).toHaveCount(0);
});

test('the filter switches between testing work and everything', async ({ page }) => {
  await page.goto('/');
  const section = page.locator('#github');
  const names = section.getByRole('heading', { level: 3 });
  await expect(page.getByTestId('github-source')).toContainText('Live from GitHub');

  await expect(section.getByRole('radio', { name: 'Testing work' })).toBeChecked();
  await expect(names).toHaveCount(testingRepos.length);
  for (const name of testingRepos) await expect(section.getByRole('link', { name })).toBeVisible();

  await section.getByRole('radio', { name: /^All \d+ repositories$/ }).check();
  await expect(names).toHaveCount(saved.repos.length + 1);
  await section.getByRole('radio', { name: 'Testing work' }).check();
  await expect(names).toHaveCount(testingRepos.length);
});

const troubles = {
  'cannot be reached': { abort: true },
  'refuses because of its rate limit': { status: 403, json: { message: 'API rate limit exceeded' } },
  'answers with something unexpected': { status: 200, json: { message: 'Moved' } },
};
for (const [what, answer] of Object.entries(troubles)) {
  test(`falls back to the saved list when GitHub ${what}`, async ({ page }) => {
    await page.route('https://api.github.com/**', (route) =>
      'abort' in answer ? route.abort() : route.fulfill({ ...answer, headers: { 'access-control-allow-origin': '*' } }));
    const asked = page.waitForRequest('https://api.github.com/**');
    await page.goto('/');
    await asked;
    const section = page.locator('#github');
    await expect(page.getByTestId('github-source')).toContainText('Saved copy from');
    await section.getByRole('radio', { name: `All ${saved.repos.length} repositories` }).check();
    await expect(section.getByRole('heading', { level: 3 })).toHaveCount(saved.repos.length);
    await expect(page.getByTestId('github-source')).toContainText('Saved copy from');
  });
}

for (const width of [390, 820, 1024]) {
  test(`no repository name is broken at ${width} px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    for (const name of testingRepos) {
      const lines = await page.locator('#github').getByRole('link', { name }).evaluate((el) => {
        const range = document.createRange();
        range.selectNodeContents(el.firstChild!);
        // The places where a name may break have boxes without a width.
        return new Set([...range.getClientRects()].filter((r) => r.width > 0).map((r) => Math.round(r.top))).size;
      });
      expect(lines, name).toBe(1);
    }
  });
}

const drawing = (page: Page) => page.locator('#github').getByRole('toolbar', { name: 'Repositories on their orbits, by language' });
const detail = (page: Page) => page.getByTestId('repo-detail');
const languageOf = (r: { language: string | null }) => r.language ?? 'Documents';

test('the drawing has a body for each listed repository, and an orbit for each language', async ({ page }) => {
  await page.goto('/');
  const section = page.locator('#github');
  await expect(page.getByTestId('github-source')).toContainText('Live from GitHub');
  const testing = saved.repos.filter((r) => testingRepos.includes(r.name));
  await expect(drawing(page).getByRole('button')).toHaveCount(testing.length);
  await expect(section.locator('.orbit-label')).toHaveCount(new Set(testing.map(languageOf)).size);

  await section.getByRole('radio', { name: /^All \d+ repositories$/ }).check();
  await expect(drawing(page).getByRole('button')).toHaveCount(saved.repos.length + 1);
  await expect(section.locator('.orbit-label')).toHaveCount(new Set([...saved.repos.map(languageOf), 'TypeScript']).size);
  for (const r of saved.repos) await expect(drawing(page).getByRole('button', { name: `${r.name}, ${languageOf(r)}`, exact: true })).toHaveCount(1);
});

test('choosing a body shows its repository, and lights the others in the same language', async ({ page }) => {
  await page.goto('/');
  const section = page.locator('#github');
  await section.getByRole('radio', { name: /^All \d+ repositories$/ }).check();
  await expect(drawing(page).getByRole('button')).toHaveCount(saved.repos.length + 1);
  for (const r of [saved.repos.find((x) => x.name === 'Foodpanda_Manual_Testing')!, saved.repos.find((x) => x.language === 'C++')!]) {
    const body = drawing(page).getByRole('button', { name: `${r.name}, `, exact: false });
    await body.press('Enter');
    await expect(body).toHaveAttribute('aria-pressed', 'true');
    await expect(detail(page)).toContainText(r.name);
    await expect(detail(page)).toContainText(repoNotes[r.name]?.about ?? r.description!.trim());
    await expect(detail(page)).toContainText(languageOf(r));
    await expect(detail(page)).toContainText(new Date(r.pushed_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }));
    await expect(detail(page).getByRole('link')).toHaveAttribute('href', r.html_url);
    const kin = saved.repos.filter((x) => x.language === r.language).length;
    await expect(drawing(page).locator('[data-kin]')).toHaveCount(kin);
    await expect(section.locator('.repo-list [data-kin]')).toHaveCount(kin);
    await expect(section.locator('.repo-list [data-on]')).toContainText(r.name);
  }
  await drawing(page).getByRole('button', { pressed: true }).press('Enter');
  await expect(drawing(page).getByRole('button', { pressed: true })).toHaveCount(0);
});

test('the arrow keys go from body to body, and a link in the list lights its body', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByTestId('github-source')).toContainText('Live from GitHub');
  const bodies = drawing(page).getByRole('button');
  await bodies.first().focus();
  await expect(detail(page)).toContainText(testingRepos[0]);
  await page.keyboard.press('ArrowRight');
  await expect(bodies.nth(1)).toBeFocused();
  await page.keyboard.press('End');
  await expect(bodies.last()).toBeFocused();
  await expect(drawing(page).locator('button[tabindex="0"]')).toHaveCount(1);

  for (const name of testingRepos) {
    await page.locator('#github').getByRole('link', { name }).focus();
    await expect(drawing(page).locator('button[data-on]')).toHaveAccessibleName(new RegExp(`^${name},`));
    await expect(detail(page)).toContainText(name);
  }
});

for (const count of [3, 40]) {
  test(`the drawing copes with ${count} repositories, and with long names`, async ({ page }) => {
    const languages = ['Go', 'Kotlin', 'Jupyter Notebook', null, 'Shell', 'PHP', 'Dart', 'Swift', 'HTML', 'CSS', 'Rust', 'Ruby'];
    const json = Array.from({ length: count }, (_, i) => ({
      name: i ? `a-repository-with-a-very-long-name-that-goes-on-and-on-and-on-${i}` : testingRepos[0],
      html_url: `https://github.com/someone/${i}`, description: null, language: languages[(i * i) % languages.length], pushed_at: '2026-01-15T08:00:00Z', fork: false,
    }));
    await page.route('https://api.github.com/**', (route) => route.fulfill({ json, headers: { 'access-control-allow-origin': '*' } }));
    await page.goto('/');
    await page.locator('#github').getByRole('radio', { name: `All ${count} repositories` }).check();
    for (const width of [320, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await expect(drawing(page).getByRole('button')).toHaveCount(count);
      const outside = await drawing(page).locator('.body-ball').evaluateAll((all) =>
        all.map((el) => el.getBoundingClientRect()).filter((box) => box.left < 0 || box.right > document.documentElement.clientWidth).length);
      expect(outside, `outside the screen at ${width} px`).toBe(0);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), `sideways at ${width} px`).toBeLessThanOrEqual(0);
    }
  });
}

test.describe('on a touch screen', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

  test('a tap where two bodies overlap chooses the nearest one', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByTestId('github-source')).toContainText('Live from GitHub');
    await page.locator('#github').getByRole('radio', { name: /^All \d+ repositories$/ }).check();
    await expect(drawing(page).getByRole('button')).toHaveCount(saved.repos.length + 1);
    await drawing(page).evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
    const all = await drawing(page).getByRole('button').evaluateAll((buttons) =>
      buttons.map((el) => ({ name: el.getAttribute('aria-label')!, box: el.getBoundingClientRect().toJSON() as DOMRect })));
    const middle = ({ box }: (typeof all)[number]) => ({ x: box.x + box.width / 2, y: box.y + box.height / 2 });
    const away = (one: (typeof all)[number], { x, y }: { x: number; y: number }) => Math.hypot(middle(one).x - x, middle(one).y - y);
    let taps = 0;
    for (const a of all) {
      for (const b of all) {
        // A little nearer to a than to b.
        const at = { x: middle(a).x * 0.6 + middle(b).x * 0.4, y: middle(a).y * 0.6 + middle(b).y * 0.4 };
        // The places for a finger are round. This one has to be inside both.
        if (a === b || [a, b].some((one) => away(one, at) > one.box.width / 2 - 2)) continue;
        if (all.some((other) => other !== a && away(other, at) < away(a, at) + 2)) continue;
        await page.touchscreen.tap(at.x, at.y);
        await expect(drawing(page).getByRole('button', { pressed: true })).toHaveAccessibleName(a.name);
        await page.touchscreen.tap(at.x, at.y);
        await expect(drawing(page).getByRole('button', { pressed: true })).toHaveCount(0);
        taps++;
      }
    }
    expect(taps).toBeGreaterThan(1);
  });
});

test.describe('with motion', () => {
  test.use({ reducedMotion: 'no-preference' });

  test('the system turns while it is on screen, and rests for a visitor who chose a body', async ({ page }) => {
    await page.goto('/');
    const orbit = page.locator('#github .orbit').first();
    await expect(orbit).toHaveCSS('animation-play-state', 'paused');
    await page.locator('#github .orbits').scrollIntoViewIfNeeded();
    await expect(orbit).toHaveCSS('animation-play-state', 'running');
    await drawing(page).getByRole('button').first().press('Enter');
    await drawing(page).getByRole('button').first().blur();
    await page.mouse.move(0, 0);
    await expect(orbit).toHaveCSS('animation-play-state', 'paused');
  });
});
