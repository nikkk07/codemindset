import { expect, test } from '@playwright/test';

test('SEO, AEO & GEO plan finder: four steps to a real, honest price', async ({ page }) => {
  await page.goto('/pricing/seo-aeo-geo/');
  const m = page.locator('#search-plans');
  // No price before the visitor chooses.
  await expect(m).not.toContainText('₹');
  await m.locator('.pm__tile', { hasText: 'Get found on Google' }).click();
  await m.locator('.pm__tile', { hasText: 'Shop or e-commerce' }).click();
  await m.getByRole('button', { name: 'Next' }).click();
  await m.getByRole('button', { name: 'Skip, show my plan' }).click();
  await expect(m.locator('.spm__len', { hasText: '1 year' })).toContainText('₹10,499');
  await m.locator('.spm__len', { hasText: '6 months' }).click();
  await m.getByRole('button', { name: 'See my plan →' }).click();
  await expect(m.locator('.plan__amount')).toHaveText('₹77,994');
  await expect(m.locator('.plan__saved')).toContainText('₹12,000');
  await expect(page.locator('body')).not.toContainText(/GST|guarantee/i);
});
