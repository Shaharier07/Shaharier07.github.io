import { aiCapabilities, aiPrinciples, aiWorkflow } from '../src/data/ai.ts';
import { automationSkills, automationSteps, codeSamples, skillSteps, stepCode } from '../src/data/automation.ts';
import { releaseStages } from '../src/data/leadership.ts';
import { expect, test } from './helpers.ts';

test.beforeEach(async ({ page }) => {
  await page.goto('/');
});

test('each workflow stage has its own drawing, and shows its agents and skills', async ({ page }) => {
  const seen = new Set<string>();
  for (const [i, stage] of aiWorkflow.entries()) {
    const button = page.locator('#ai').getByRole('button', { name: stage.name });
    if ((await button.getAttribute('aria-expanded')) === 'false') await button.click();
    const panel = page.locator(`#ai-step-${i}`);
    await expect(panel).toBeVisible();
    await expect(panel.getByRole('definition')).toHaveText([...stage.agents, ...stage.skills]);
    seen.add(await panel.locator('svg.flow-scene').innerHTML());
  }
  expect(seen.size).toBe(aiWorkflow.length);
});

test('the rules of the agent team, and what is implemented and planned, can be read without a click', async ({ page }) => {
  const ai = page.locator('#ai');
  for (const { name, text } of aiPrinciples) {
    await expect(ai.getByRole('heading', { name })).toBeVisible();
    await expect(ai.getByText(text)).toBeVisible();
  }
  for (const item of [...aiCapabilities.agents, ...aiCapabilities.skills]) await expect(ai.locator('.glass').getByRole('listitem').filter({ hasText: item }).last()).toBeVisible();
  const planned = ai.locator('.planned');
  await expect(planned).toContainText('not built yet');
  await expect(planned.getByRole('listitem')).toHaveText(aiCapabilities.planned);
});

test('every word that is joined to a file really is in its code excerpt', () => {
  expect(stepCode).toHaveLength(automationSteps.length);
  for (const { sample, parts } of stepCode) {
    const { code } = codeSamples.find((s) => s.id === sample)!;
    for (const { word } of parts) expect(code).toContain(word);
  }
  expect(Object.keys(skillSteps).sort()).toEqual([...automationSkills].sort());
});

test('choosing a file opens its code, marks the joined words and lights the tools', async ({ page }) => {
  const section = page.locator('#automation');
  for (const [i, { name }] of automationSteps.entries()) {
    const button = section.getByRole('button', { name: `${i + 1}. ${name}` });
    await button.click();
    await expect(button).toHaveAttribute('aria-pressed', 'true');
    await expect(section.getByRole('button', { pressed: true })).toHaveCount(1);
    const { sample, file, parts } = stepCode[i];
    const { label, code } = codeSamples.find((s) => s.id === sample)!;
    await expect(section.getByRole('tab', { selected: true })).toHaveText(label);
    const panel = section.getByRole('tabpanel');
    expect((await panel.locator('pre').textContent())!.trimEnd()).toBe(code);
    await expect(panel.locator('pre .code-word')).toHaveCount(parts.length);
    await expect(panel.locator('.joined-file')).toContainText(file);
    await expect(section.locator('.tool[data-lit="true"]')).toHaveCount(automationSkills.filter((s) => skillSteps[s].includes(i)).length);
  }
  // A tab leads to the file that its code belongs to.
  await section.getByRole('tab', { name: 'Failure evidence' }).click();
  await expect(section.getByRole('button', { pressed: true })).toHaveText('5. Report');
});

test('the quality gate opens only when the stages before it are done', async ({ page }) => {
  const section = page.locator('#leadership');
  const gate = section.locator('.gate');
  for (const [i, stage] of releaseStages.entries()) {
    await section.getByRole('button', { name: stage.name }).click();
    await expect(section.getByRole('button', { pressed: true })).toHaveText(stage.name);
    await expect(gate).toHaveAttribute('data-open', String(i >= 3));
    await expect(gate.locator('li[data-on="true"]')).toHaveCount(Math.min(i + 1, 3));
  }
});

for (const width of [390, 820, 1024, 1440]) {
  test(`all texts of the release loop are visible at ${width} px, and none covers another`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    const section = page.locator('#leadership');
    for (const stage of releaseStages) {
      await expect(section.getByText(stage.question)).toBeVisible();
      for (const { name, text } of stage.items) {
        await expect(section.getByText(name, { exact: true })).toBeVisible();
        await expect(section.getByText(text)).toBeVisible();
      }
    }
    const overlaps = await section.locator('.loop-text, .loop-name, .gate').evaluateAll((all) => {
      const boxes = all.map((el) => ({ name: el.textContent!.slice(0, 20), box: el.getBoundingClientRect() }));
      return boxes.flatMap((a, i) => boxes.slice(i + 1)
        .filter((b) => Math.min(a.box.right, b.box.right) - Math.max(a.box.left, b.box.left) > 1 && Math.min(a.box.bottom, b.box.bottom) - Math.max(a.box.top, b.box.top) > 1)
        .map((b) => `${a.name} / ${b.name}`));
    });
    expect(overlaps).toEqual([]);
  });
}

test.describe('with motion', () => {
  test.use({ reducedMotion: 'no-preference' });

  test('the lights that travel do not make the page wider', async ({ page }) => {
    for (const width of [390, 820, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      for (const id of ['ai', 'automation', 'leadership']) {
        await page.locator(`#${id}`).scrollIntoViewIfNeeded();
        // Every animation at its end, where a light is furthest from its start.
        const wide = await page.locator(`#${id}`).evaluate((el) => {
          for (const a of el.getAnimations({ subtree: true })) { a.pause(); a.currentTime = Number(a.effect!.getComputedTiming().delay) + Number(a.effect!.getComputedTiming().duration) - 1; }
          return document.documentElement.scrollWidth - document.documentElement.clientWidth;
        });
        expect.soft(wide, `${id} at ${width} px`).toBe(0);
      }
    }
  });

  test('the workflow runs by itself until a stage is chosen', async ({ page }) => {
    await page.clock.install();
    await page.reload();
    const open = page.locator('#ai .pipe').getByRole('button', { expanded: true });
    await page.locator('#ai .pipe').scrollIntoViewIfNeeded();
    await expect(page.locator('#ai .pipe').locator('..')).toHaveAttribute('data-live');
    // In small steps, because the timer of the section starts a moment after it is marked as live.
    await expect(async () => {
      await page.clock.runFor(1000);
      await expect(open).toContainText(aiWorkflow[1].name, { timeout: 100 });
    }).toPass({ intervals: [50] });

    await page.locator('#ai').getByRole('button', { name: aiWorkflow[4].name }).press('Enter');
    await page.mouse.move(2, 2);
    await page.clock.runFor(30000);
    await expect(open).toContainText(aiWorkflow[4].name);
  });
});

test('without motion nothing changes by itself, and every drawing is complete', async ({ page }) => {
  await page.locator('#ai .pipe').scrollIntoViewIfNeeded();
  await page.waitForTimeout(300);
  const running = await page.locator('#ai, #automation, #leadership').evaluateAll((all) =>
    all.flatMap((el) => el.getAnimations({ subtree: true })).filter((a) => a instanceof CSSAnimation).map((a) => (a as CSSAnimation).animationName));
  expect(running).toEqual([]);
});

test.describe('on a phone', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

  test('the page does not move when the workflow stage changes', async ({ page }) => {
    const pipe = page.locator('#ai .pipe');
    const heights = new Set<number>();
    for (const { name } of aiWorkflow) {
      const button = pipe.getByRole('button', { name });
      if ((await button.getAttribute('aria-expanded')) === 'false') await button.tap();
      heights.add(Math.round((await pipe.boundingBox())!.height));
    }
    expect([...heights]).toHaveLength(1);
  });
});
