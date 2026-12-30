import type { Page } from '@playwright/test';
import { site } from '../src/data/site.ts';
import { expect, test } from './helpers.ts';

declare global {
  interface Window { openedMail?: string }
}

const form = (page: Page) => page.getByRole('form', { name: 'Contact form' });
const field = (page: Page, name: 'Name' | 'Your email' | 'Message') => form(page).getByLabel(name, { exact: true });
const send = (page: Page) => form(page).getByRole('button').click();
const status = (page: Page) => form(page).getByRole('status');
const invalid = (page: Page) => form(page).locator('[aria-invalid="true"]');

test.beforeEach(async ({ page }) => {
  // Keeps the email app closed, and remembers what it would have been given.
  await page.addInitScript(() => {
    navigation.addEventListener('navigate', (event) => {
      if (!event.destination.url.startsWith('mailto:')) return;
      event.preventDefault();
      window.openedMail = event.destination.url;
    });
  });
  await page.goto('/#contact');
});

test('an empty form shows three errors and goes to the first one', async ({ page }) => {
  await send(page);
  await expect(invalid(page)).toHaveCount(3);
  await expect(field(page, 'Name')).toBeFocused();
  await expect(field(page, 'Name')).toHaveAccessibleDescription(/name/i);
  await expect(field(page, 'Your email')).toHaveAccessibleDescription(/email address/i);
  await expect(field(page, 'Message')).toHaveAccessibleDescription(/at least 10 characters/i);
  await expect(status(page)).toBeEmpty();

  await field(page, 'Name').fill('Test Visitor');
  await expect(invalid(page)).toHaveCount(2);
});

for (const email of ['not-an-email', 'name@company', 'two words@company.com', '@company.com']) {
  test(`the email address "${email}" is refused`, async ({ page }) => {
    await field(page, 'Name').fill('Test Visitor');
    await field(page, 'Your email').fill(email);
    await field(page, 'Message').fill('A message that is long enough.');
    await send(page);
    await expect(invalid(page)).toHaveCount(1);
    await expect(field(page, 'Your email')).toBeFocused();
    await expect(field(page, 'Your email')).toHaveAttribute('aria-invalid', 'true');
    await expect(status(page)).toBeEmpty();
    expect(await page.evaluate(() => window.openedMail)).toBeUndefined();
  });
}

test('a complete form opens an email draft with the message in it', async ({ page, browserName }) => {
  await field(page, 'Name').fill('Test Visitor');
  await field(page, 'Your email').fill('visitor@example.com');
  await field(page, 'Message').fill('Hello & welcome?\nSecond line, with 100% of the text.');
  await send(page);
  await expect(status(page)).toContainText('Your email app should now show the message');
  await expect(status(page)).toContainText(site.email);
  await expect(invalid(page)).toHaveCount(0);

  // Firefox does not tell the page about an address that opens another app.
  if (browserName !== 'firefox') {
    const draft = new URL((await page.evaluate(() => window.openedMail))!);
    expect(draft.pathname).toBe(site.email);
    expect(draft.searchParams.get('subject')).toContain('Test Visitor');
    expect(draft.searchParams.get('body')).toContain('Hello & welcome?\nSecond line, with 100% of the text.');
    expect(draft.searchParams.get('body')).toContain('visitor@example.com');
  }

  // The connection stands, from the form to the email address.
  await expect(form(page).locator('.link-hub')).toHaveAttribute('data-complete');
  await expect(page.locator('.reach-email')).toHaveAttribute('data-lit');
});

test('the draft message goes away when the next try has an error', async ({ page }) => {
  await field(page, 'Name').fill('Test Visitor');
  await field(page, 'Your email').fill('visitor@example.com');
  await field(page, 'Message').fill('A message that is long enough.');
  await send(page);
  await expect(status(page)).not.toBeEmpty();
  await field(page, 'Message').fill('');
  await send(page);
  await expect(invalid(page)).toHaveCount(1);
  await expect(status(page)).toBeEmpty();
});

test('the email address can be copied', async ({ page, context, browserName }) => {
  // Only Chromium lets a test read the clipboard. Elsewhere the test takes the text before it gets there.
  if (browserName === 'chromium') await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  else await page.evaluate(() => { let kept = ''; Object.assign(navigator.clipboard, { writeText: async (text: string) => { kept = text; }, readText: async () => kept }); });
  await page.getByRole('button', { name: 'Copy address' }).click();
  await expect(page.getByRole('button', { name: 'Copied' })).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(site.email);
});

test('the phone number can be read and dialled', async ({ page }) => {
  await page.goto('/#contact');
  await expect(page.locator('#contact').getByRole('link', { name: site.phone! })).toHaveAttribute('href', 'tel:+8801769911117');
  await expect(page.locator('#contact')).toContainText('Dhaka, Bangladesh');
});

test('the fields offer autofill and the right keyboard, and are large enough for iOS not to zoom in', async ({ page }) => {
  await expect(field(page, 'Name')).toHaveAttribute('autocomplete', 'name');
  await expect(field(page, 'Your email')).toHaveAttribute('autocomplete', 'email');
  await expect(field(page, 'Your email')).toHaveAttribute('type', 'email');
  for (const name of ['Name', 'Your email', 'Message'] as const) {
    const size = await field(page, name).evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
    expect(size, name).toBeGreaterThanOrEqual(16);
  }
});
