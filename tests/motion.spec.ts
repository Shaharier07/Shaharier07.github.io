import { expect, test } from './helpers.ts';

test.use({ reducedMotion: 'no-preference' });

test('the lights of a connection run along their line', async ({ page }) => {
  await page.goto('/');
  // A connection of its own, so that the test does not depend on which drawing is on the screen.
  await page.evaluate(() => document.body.insertAdjacentHTML('beforeend', `<svg id="probe" width="400" height="60" style="position:fixed;inset:0">
    <g class="flow flow-cool" data-active="true" style="--count:2;--seconds:4s"><path d="M10 30H390" class="flow-light" pathLength="100" /></g></svg>`));
  const light = page.locator('#probe .flow-light');
  const offset = () => light.evaluate((el) => parseFloat(getComputedStyle(el).strokeDashoffset));
  expect(await light.evaluate((el) => getComputedStyle(el).strokeDasharray), 'dots, not a solid line').toMatch(/^0\.01px, 49\.99/);
  await expect.poll(offset).toBeLessThan(-5);
});

test('nothing in a drawing moves while it is off the screen, not even a pseudo-element', async ({ page }) => {
  await page.goto('/');
  const moving = () => page.evaluate(() => document.getAnimations().flatMap((animation) => {
    const { target, pseudoElement } = animation.effect as KeyframeEffect;
    const stage = target?.closest('[data-stage]');
    return animation instanceof CSSAnimation && animation.playState === 'running' && stage && !stage.hasAttribute('data-live')
      ? [`${animation.animationName} in ${target!.closest('section, footer')?.id} ${pseudoElement ?? ''}`] : [];
  }));
  for (const part of await page.locator('section[id], footer').all()) {
    await part.evaluate((el) => el.scrollIntoView({ behavior: 'instant' }));
    await expect.poll(moving).toEqual([]);
  }
});
