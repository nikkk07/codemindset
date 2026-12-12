import { expect, test } from '@playwright/test';

test('Search Growth plan finder: four taps to a real, honest price', async ({ page }) => {
  await page.goto('/pricing/seo-aeo-geo/');
  const m = page.locator('#search-plans');
  // No plan price before the visitor chooses.
  await expect(m).not.toContainText('/month');
  await m.locator('.pm__tile', { hasText: 'Shop or e-commerce' }).click();
  await m.locator('.pm__tile', { hasText: 'A few cities' }).click();
  await expect(m).toContainText('₹1,499');
  await m.getByRole('button', { name: 'Skip, show my plan' }).click();
  await expect(m.locator('.spm__len', { hasText: '1 year' })).toContainText('₹6,999');
  await m.locator('.spm__len', { hasText: '6 months' }).click();
  await m.getByRole('button', { name: 'See my plan →' }).click();
  await expect(m.locator('.plan__amount')).toHaveText('₹47,994');
  await expect(m.locator('.plan__saved')).toContainText('₹12,000');
  await m.locator('.spm__tier', { hasText: 'Pro' }).click();
  await expect(m.locator('.plan__amount')).toHaveText('₹95,994');
  await expect(page.locator('body')).not.toContainText(/GST|guarantee/i);
});

test('Pricing Hub: one tap to every price, briefs for apps and CRMs', async ({ page }) => {
  await page.goto('/pricing/');
  for (const t of ['Website', 'Mobile app', 'AI chatbot', 'CRM & business software'])
    await expect(page.locator('.hub__title').getByText(t, { exact: true })).toBeVisible();
  await page.locator('.hub__tile', { hasText: 'Mobile app' }).click();
  await expect(page).toHaveURL(/\/pricing\/app\/$/);
  const q = page.locator('#quote');
  await q.locator('.pm__tile', { hasText: 'Bookings or appointments' }).click();
  await q.locator('.pm__tile', { hasText: 'Android and iPhone' }).click();
  await q.locator('.pm__tile', { hasText: 'Online payments' }).click();
  await q.getByRole('button', { name: 'Next' }).click();
  await q.locator('.pm__tile', { hasText: 'In 1–2 months' }).click();
  await expect(q).toContainText('Your brief is ready');
  await expect(q).not.toContainText('₹');
});
