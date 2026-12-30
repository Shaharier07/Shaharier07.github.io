import { about } from '../src/data/about.ts';
import { jobs } from '../src/data/experience.ts';
import { site } from '../src/data/site.ts';
import { expect, expectScrolledTo, mainMenu, test } from './helpers.ts';

test.beforeEach(async ({ page }) => {
  await page.goto('/');
});

test.describe('hero', () => {
  test('the headline keeps its words, with the key words in colour', async ({ page }) => {
    const headline = page.getByRole('heading', { level: 1 });
    await expect(headline).toHaveText(site.headline);
    await expect(headline.locator('.type-gradient')).toHaveText([...site.headlineWords]);
  });

  test('every fact is on the first screen and leads to the section that shows it', async ({ page }) => {
    const facts = page.locator('#home').getByRole('listitem').getByRole('link');
    await expect(facts).toHaveText(site.facts);
    for (const [i, id] of ['ai', 'experience', 'projects', 'leadership', 'automation'].entries()) {
      await expect(facts.nth(i)).toBeInViewport({ ratio: 1 });
      await facts.nth(i).click();
      await expect(page).toHaveURL(`/#${id}`);
      await expectScrolledTo(page, page.locator(`#${id}`));
      await page.goto('/');
    }
  });

  test('the way from a fact to the portrait lights up for the mouse and for the keyboard', async ({ page }) => {
    const facts = page.locator('#home').getByRole('listitem').getByRole('link');
    const way = page.locator('#home .fact-way');
    await expect(way).toHaveCount(0);
    await facts.nth(1).hover();
    await expect(way).toHaveCount(1);
    await page.mouse.move(5, 5);
    await expect(way).toHaveCount(0);
    await facts.nth(3).focus();
    await expect(way).toHaveCount(1);
  });
});

test.describe('about me', () => {
  test('the drawing only uses words of the texts', () => {
    const [ai, craft, tools] = about.summary;
    expect(ai).toContain(about.lens);
    for (const word of about.craft) expect(craft).toContain(word);
    for (const word of about.tools) expect(tools).toContain(word);
    for (const topic of about.topics) for (const word of topic.words) expect(topic.text).toContain(word);
  });

  test('all texts can be read without choosing anything', async ({ page }) => {
    const section = page.locator('#about');
    for (const text of [about.lead, ...about.summary, ...about.topics.map((t) => t.text)]) {
      await expect(section.getByRole('paragraph').filter({ hasText: text })).toBeVisible();
    }
  });

  test('choosing a topic lights its words in the text and in the drawing', async ({ page }) => {
    const section = page.locator('#about');
    for (const { title, text, words } of [...about.topics.slice(1), about.topics[0]]) {
      await section.getByRole('button', { name: title }).press('Enter');
      await expect(section.getByRole('button', { pressed: true })).toHaveText([title]);
      await expect(section.getByRole('paragraph').filter({ hasText: text }).locator('.text-warm')).toHaveText(words);
      await expect(section.locator('.bench-words[data-on="true"] li')).toHaveText(words);
      await expect(section.locator('.bench-words:visible')).toHaveCount(1);
    }
  });

  test.describe('with animations on', () => {
    test.use({ reducedMotion: 'no-preference' });

    test('the topics take turns until the visitor chooses one', async ({ page }) => {
      await page.clock.install();
      await page.reload();
      const section = page.locator('#about');
      const chosen = section.getByRole('button', { pressed: true });
      await section.locator('.bench').scrollIntoViewIfNeeded();
      await expect(section).toHaveAttribute('data-live');
      await expect(chosen).toHaveText([about.topics[0].title]);
      await expect(async () => {
        await page.clock.runFor(1000);
        await expect(chosen).toHaveText([about.topics[1].title], { timeout: 100 });
      }).toPass();
      await section.getByRole('button', { name: about.topics[3].title }).click();
      await page.clock.runFor(20_000);
      await expect(chosen).toHaveText([about.topics[3].title]);
    });
  });
});

test.describe('experience', () => {
  const steps = jobs.toReversed();

  test('the climb goes from the first job up to the present one, with every date and duty', async ({ page }) => {
    const items = page.locator('#experience ol > li');
    await expect(items).toHaveCount(jobs.length);
    let height = Infinity;
    for (const [i, job] of steps.entries()) {
      const item = items.nth(i);
      await expect(item.getByRole('heading', { level: 3 })).toHaveText(job.role);
      await expect(item).toContainText(job.company!);
      await expect(item).toContainText(job.dates!);
      if (job.experience) await expect(item).toContainText(job.experience);
      await expect(item.getByRole('listitem')).toHaveText(job.duties);
      await expect(item.getByText('Current position')).toHaveCount(job.current ? 1 : 0);
      const { y } = (await item.locator('.ascent-stop').boundingBox())!;
      expect(y, `${job.role} is higher than the job before`).toBeLessThan(height);
      height = y;
    }
  });

  test('a job is chosen with the keyboard or the mouse, the present one at first', async ({ page }) => {
    const section = page.locator('#experience');
    const chosen = section.getByRole('button', { pressed: true });
    await expect(chosen).toHaveText([jobs.find((job) => job.current)!.role]);
    await section.getByRole('button', { name: steps[0].role }).press('Enter');
    await expect(chosen).toHaveText([steps[0].role]);
    await section.getByText(steps[2].duties[0]).hover();
    await expect(chosen).toHaveText([steps[2].role]);
  });

  test('the products of a job lead to their project pages', async ({ page }) => {
    for (const { slug, label } of steps.flatMap((job) => job.projects ?? [])) {
      await page.goto('/');
      await page.locator('#experience').getByRole('link', { name: label }).click();
      await expect(page).toHaveURL(`/projects/${slug}`);
      await expect(page.getByRole('heading', { level: 1 })).toContainText(label, { ignoreCase: true });
    }
  });

  test.describe('with animations on', () => {
    test.use({ reducedMotion: 'no-preference' });

    test('the line draws itself with the scroll and is complete when the menu leads there', async ({ page }) => {
      const missing = () => page.locator('.ascent-line').evaluate((el) => parseFloat(getComputedStyle(el).strokeDashoffset));
      await expect(page.locator('.ascent-line')).toHaveCount(1);
      await expect.poll(missing).toBe(1);
      await mainMenu(page).getByRole('link', { name: 'Experience' }).click();
      await expectScrolledTo(page, page.locator('#experience'));
      await expect.poll(missing).toBe(0);
    });
  });

  test.describe('on a phone', () => {
    test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

    test('the job in the middle of the screen is the chosen one', async ({ page }) => {
      for (const { role } of steps) {
        await page.getByRole('heading', { name: role, exact: true }).evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
        await expect(page.locator('#experience').getByRole('button', { pressed: true })).toHaveText([role]);
      }
    });
  });
});
