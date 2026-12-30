import { projects } from '../src/data/projects.ts';
import { experience } from '../src/data/site.ts';
import { routes } from '../src/seo.ts';
import { expect, openIn, pages, test, themeButton, themes, unknownPage, watchForErrors } from './helpers.ts';

for (const project of projects) {
  test(`"Project details" opens ${project.title}`, async ({ page }) => {
    await page.goto('/');
    await page.getByRole('link', { name: `Project details: ${project.title}` }).click();
    await expect(page).toHaveURL(`/projects/${project.slug}`);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(project.title);
    await expect(page).toHaveTitle(new RegExp(project.title));
  });
}

test('the title and description follow along when moving between pages', async ({ page }) => {
  const shown = async () => ({
    title: await page.title(),
    description: await page.locator('meta[name="description"]').getAttribute('content'),
  });
  await page.goto('/');
  const home = await shown();
  for (const { slug } of projects) {
    // What the same address says when it is opened directly.
    const direct = await page.context().newPage();
    await direct.goto(`/projects/${slug}`);
    const expected = {
      title: await direct.title(),
      description: await direct.locator('meta[name="description"]').getAttribute('content'),
    };
    await direct.close();
    await page.locator(`#projects a[href="/projects/${slug}"]`).click();
    await expect.poll(shown).toEqual(expected);
    await page.goBack();
    await expect.poll(shown).toEqual(home);
  }
});

test('an unknown address shows the not-found page, with a way home', async ({ page }) => {
  for (const address of [unknownPage, '/projects/no-such-project']) {
    const response = await page.goto(address);
    expect(response!.status()).toBe(404);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('This page does not exist');
    await expect(page).toHaveTitle(/Page not found/);
  }
  await page.getByRole('link', { name: 'Go to the home page' }).click();
  await expect(page).toHaveURL('/');
  await expect(page.locator('#projects')).toBeAttached();
});

for (const theme of themes) {
  for (const path of pages) {
    test(`${path} loads without errors in the ${theme} theme`, async ({ page }) => {
      const errors = watchForErrors(page);
      await openIn(page, theme, path);
      // The button only answers once React has taken over the page, so hydration is over by then.
      await themeButton(page).click();
      await expect(page.locator('html')).not.toHaveAttribute('data-theme', theme);
      // The browser itself logs the 404 status of an unknown address.
      expect(errors.filter((e) => !(path === unknownPage && e.includes('status of 404')))).toEqual([]);
    });
  }
}

/** The HTML as it leaves the server, read by a real parser but with no script run. */
test.describe('before JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  for (const path of pages) {
    test(`${path} already has one main heading, a title and a description`, async ({ page, request }) => {
      const html = await (await request.get(path)).text();
      await page.setContent(html, { waitUntil: 'commit' });
      await expect(page.locator('h1')).toHaveCount(1);
      await expect(page.locator('h1')).not.toBeEmpty();
      await expect(page.locator('head > title')).toHaveCount(1);
      await expect(page).toHaveTitle(/\S+/);
      await expect(page.locator('head > meta[name="description"]')).toHaveAttribute('content', /\S.{40,}/);
    });
  }

  test('no two pages share a title or a description', async ({ request }) => {
    const heads = await Promise.all(routes.map(async (path) => {
      const html = await (await request.get(path)).text();
      return { title: html.match(/<title>(.*?)<\/title>/)?.[1], description: html.match(/name="description" content="(.*?)"/)?.[1] };
    }));
    expect(new Set(heads.map((h) => h.title)).size).toBe(routes.length);
    expect(new Set(heads.map((h) => h.description)).size).toBe(routes.length);
  });
});

test('no page mentions Cypress', async ({ page, request }) => {
  for (const path of pages) {
    expect(await (await request.get(path)).text(), `HTML of ${path}`).not.toMatch(/cypress/i);
    await page.goto(path);
    expect(await page.locator('html').evaluate((el) => el.textContent), `text of ${path}`).not.toMatch(/cypress/i);
  }
});

test('the years of experience are the same everywhere', async ({ page, request }) => {
  for (const path of pages) {
    const html = await (await request.get(path)).text();
    for (const [years] of html.matchAll(/\d+\+? years?/gi)) expect(years, path).toBe(experience);
  }
  await page.goto('/');
  for (const part of ['#home', '#about', '#experience']) await expect(page.locator(part)).toContainText(experience);
  await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', new RegExp(experience.replace('+', '\\+')));
});

test('the resume downloads as a real PDF', async ({ page, request }) => {
  await page.goto('/');
  const link = page.getByRole('link', { name: 'Download Resume' });
  await expect(link).toHaveAttribute('download');
  const response = await request.get((await link.getAttribute('href'))!);
  expect(response.ok()).toBe(true);
  expect(response.headers()['content-type']).toContain('application/pdf');
  expect((await response.body()).subarray(0, 4).toString()).toBe('%PDF');

  const download = page.waitForEvent('download');
  await link.click();
  expect((await download).suggestedFilename()).toMatch(/\.pdf$/);
});

test('links to other sites are https and open safely in a new tab', async ({ page }) => {
  for (const path of pages) {
    await page.goto(path);
    const links = await page.locator('a[href]').evaluateAll((all) =>
      (all as HTMLAnchorElement[])
        .filter((a) => a.origin !== location.origin && !['mailto:', 'tel:'].includes(a.protocol))
        .map((a) => ({ href: a.href, target: a.target, rel: a.rel })));
    expect(links.length).toBeGreaterThan(0);
    for (const link of links) {
      expect(link.href, path).toMatch(/^https:\/\//);
      expect(link, link.href).toMatchObject({ target: '_blank', rel: expect.stringContaining('noopener') });
    }
  }
});

test('links within the site lead to pages and sections that exist', async ({ page, request }) => {
  const targets = new Set<string>();
  for (const path of routes) {
    await page.goto(path);
    const links = await page.locator('a[href]').evaluateAll((all) =>
      (all as HTMLAnchorElement[]).filter((a) => a.origin === location.origin).map((a) => a.pathname + a.hash));
    links.forEach((link) => targets.add(link));
  }
  for (const target of targets) {
    const [path, id] = target.split('#');
    const response = await request.get(path);
    expect(response.status(), target).toBe(200);
    if (id) expect(await response.text(), target).toContain(`id="${id}"`);
  }
});
