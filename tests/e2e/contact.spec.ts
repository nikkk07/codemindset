import { expect, test, type Page } from '@playwright/test';

async function walkToContact(page: Page) {
  // One tap on a need moves straight to the contact step.
  await page.getByRole('radio', { name: /CRM & automation/ }).click();
  await expect(page.getByLabel('Your name')).toBeVisible();
}

async function fillContact(page: Page, name = 'Asha Rao') {
  await page.getByLabel('Your name').fill(name);
  await page.getByLabel('Phone number', { exact: true }).fill('+91 98765 43210');
}

test.describe('project form (2 steps)', () => {
  test('shows a short list and lets visitors skip the first step', async ({ page }) => {
    await page.goto('/contact/');
    const need = page.getByRole('radiogroup', { name: 'What can we build for you?' });
    await expect(need.getByRole('radio')).toHaveCount(6);
    await page.getByTestId('intake-continue').click();
    await expect(page.getByTestId('enquiry-error-summary')).toHaveCount(0);
    await expect(
      page.getByRole('group', { name: 'How can we reach you?' }).locator('legend'),
    ).toBeFocused();
  });

  test('needs only a name and a phone number', async ({ page }) => {
    await page.goto('/contact/');
    await walkToContact(page);
    await page.getByTestId('intake-submit').click();
    const summary = page.getByTestId('enquiry-error-summary');
    await expect(summary).toContainText('Enter your name');
    await expect(summary).toContainText('phone number');
    await expect(summary.locator('li')).toHaveCount(2);
  });

  test('asks for a WhatsApp number only when the phone is not on WhatsApp', async ({ page }) => {
    await page.goto('/contact/');
    await walkToContact(page);
    await expect(page.getByLabel(/Your WhatsApp number/)).toHaveCount(0);
    await page.getByRole('radio', { name: 'No' }).check();
    await expect(page.getByLabel(/Your WhatsApp number/)).toBeVisible();
    await page.getByRole('radio', { name: 'Yes' }).check();
    await expect(page.getByLabel(/Your WhatsApp number/)).toHaveCount(0);
  });

  test('can go back without losing answers', async ({ page }) => {
    await page.goto('/contact/');
    await walkToContact(page);
    await page.getByRole('button', { name: 'Back' }).click();
    await expect(page.getByRole('radio', { name: /CRM & automation/ })).toBeChecked();
  });

  test('confirms success only after the provider accepts the message', async ({ page }) => {
    await page.goto('/contact/');
    await page.waitForTimeout(3100); // above the minimum fill time used for spam filtering
    await walkToContact(page);
    await fillContact(page);
    await page.getByTestId('intake-submit').click();
    const ok = page.getByTestId('enquiry-success');
    await expect(ok).toBeVisible();
    await expect(ok).toBeFocused();
  });

  test('reports a delivery failure truthfully and keeps the answers', async ({ page }) => {
    await page.goto('/contact/');
    await page.waitForTimeout(3100);
    await walkToContact(page);
    await fillContact(page, 'SIMULATE-FAILURE Test');
    await page.getByTestId('intake-submit').click();
    const err = page.getByTestId('enquiry-delivery-error');
    await expect(err).toContainText('Your enquiry was not sent');
    await expect(err.locator('a[data-contact="whatsapp"]')).toBeVisible();
    await expect(page.getByTestId('enquiry-success')).toHaveCount(0);
  });

  test('rejects submissions faster than a person could type', async ({ page }) => {
    await page.goto('/contact/');
    await walkToContact(page);
    await fillContact(page);
    await page.getByTestId('intake-submit').click();
    await expect(page.getByTestId('enquiry-delivery-error')).toBeVisible();
  });

  test('pre-selects the service when arriving from a service page', async ({ page }) => {
    await page.goto('/services/crm-whatsapp-integration/');
    await page.getByRole('link', { name: 'Connect my tools' }).first().click();
    await expect(page.getByRole('radio', { name: /CRM & automation/ })).toBeChecked();
  });

  test('pre-selects a service outside the short list too', async ({ page }) => {
    await page.goto('/contact/?service=custom-software');
    await expect(page.getByRole('radio', { name: /Custom software/ })).toBeChecked();
  });

  test('works without JavaScript: every step is visible and the server validates', async ({
    browser,
  }) => {
    const ctx = await browser.newContext({ javaScriptEnabled: false });
    const page = await ctx.newPage();
    await page.goto('/contact/');
    await expect(page.getByRole('group', { name: 'How can we reach you?' })).toBeVisible();
    await page.getByRole('button', { name: 'Send enquiry' }).click();
    await expect(page.getByTestId('enquiry-error-summary')).toBeVisible();
    await ctx.close();
  });
});

test.describe('callback form (home page)', () => {
  test('validates name and phone', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Request a callback' }).click();
    const form = page.getByTestId('callback-form');
    await expect(form).toContainText('Enter your name.');
    await expect(form).toContainText('phone or WhatsApp number');
  });

  test('keeps letters out of the phone and digits out of the name', async ({ page }) => {
    await page.goto('/');
    const form = page.getByTestId('callback-form');
    await form.getByLabel('Your name').pressSequentially('Ravi56 Kumar');
    await expect(form.getByLabel('Your name')).toHaveValue('Ravi Kumar');
    await form.getByLabel('Phone or WhatsApp number').pressSequentially('41414jkjj');
    await expect(form.getByLabel('Phone or WhatsApp number')).toHaveValue('41414');
    // Five digits is not a usable number, so no green tick.
    expect(
      await form
        .getByLabel('Phone or WhatsApp number')
        .evaluate((el) => (el as HTMLInputElement).validity.valid),
    ).toBe(false);
  });

  test('sends with three fields', async ({ page }) => {
    await page.goto('/');
    await page.waitForTimeout(3100);
    const form = page.getByTestId('callback-form');
    await form.getByLabel('Your name').fill('Ravi Kumar');
    await form.getByLabel('Phone or WhatsApp number').fill('+91 98765 43210');
    await form.getByRole('combobox', { name: /What can we build for you/ }).click();
    await form.getByRole('option', { name: /Mobile app/ }).click();
    await expect(form.getByRole('combobox', { name: /What can we build for you/ })).toContainText(
      'Mobile app',
    );
    await form.getByRole('button', { name: 'Request a callback' }).click();
    await expect(page.getByTestId('callback-success')).toBeVisible();
  });
});
