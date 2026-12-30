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
