import { expect, test } from '@playwright/test';

/** Speed and navigation behaviour people notice: instant hero, predictable scrolling. */

test('the hero renders with only the self-hosted display font and no animation scripts', async ({
  page,
}) => {
  const fonts: string[] = [];
  page.on('request', (r) => r.resourceType() === 'font' && fonts.push(r.url()));
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('.lux-picker')).toBeVisible();
  await expect(page.locator('#hero-title')).toBeVisible();
  await page.waitForLoadState('load');
  // One display serif (Ink & Champagne), self-hosted by next/font: never Google's servers.
  expect(fonts.length).toBeLessThanOrEqual(2);
  for (const f of fonts) expect(new URL(f).origin).toBe(new URL(page.url()).origin);
  expect(await page.locator('canvas').count()).toBe(0);
});

test('a page opened from the bottom of another page starts at the top', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await page.locator('footer a[href="/about/"]').first().click();
  await page.waitForURL('**/about/');
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
});

test('Back returns to the same place on the previous page', async ({ page }) => {
  await page.goto('/services/website-development/');
  await page.evaluate(() => window.scrollTo(0, 1500));
  await page.waitForTimeout(100);
  const y = await page.evaluate(() => Math.round(window.scrollY));
  await page.evaluate(() => {
    const a = [...document.querySelectorAll<HTMLAnchorElement>('main a[href^="/services/"]')].find(
      (x) => x.getAttribute('href')!.split('/').length > 4,
    )!;
    a.click();
  });
  await page.waitForURL((u) => u.pathname !== '/services/website-development/');
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
  await page.goBack();
  await page.waitForURL('**/services/website-development/');
  await expect.poll(() => page.evaluate(() => Math.round(window.scrollY))).toBeGreaterThan(y - 5);
});

test('a link to a section on another page lands on that section, even if the browser does not jump', async ({
  page,
}) => {
  await page.goto('/services/website-development/');
  // Safari sometimes skips the framework's own jump and keeps the old position (the footer).
  await page.evaluate(() => {
    Element.prototype.scrollIntoView = () => {};
    window.scrollTo(0, document.body.scrollHeight);
  });
  await page
    .locator('a[href="/pricing/#domain-search"]')
    .first()
    .evaluate((a) => (a as HTMLAnchorElement).click());
  await page.waitForURL('**/pricing/#domain-search');
  await expect
    .poll(() =>
      page.evaluate(() =>
        Math.round(document.getElementById('domain-search')!.getBoundingClientRect().top),
      ),
    )
    .toBeGreaterThanOrEqual(0);
  const top = await page.evaluate(() =>
    Math.round(document.getElementById('domain-search')!.getBoundingClientRect().top),
  );
  expect(top).toBeLessThan(200);
});
