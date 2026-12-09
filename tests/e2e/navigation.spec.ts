import { expect, test } from '@playwright/test';

test.describe('desktop', () => {
  test.use({ viewport: { width: 1280, height: 860 } });

  test('services menu: the five everyday services first, bigger projects aside; Escape closes', async ({
    page,
  }) => {
    await page.goto('/');
    const trigger = page.getByRole('button', { name: 'Solutions' });
    await trigger.click();
    const menu = page.getByTestId('services-menu');
    await expect(menu).toBeVisible();
    await expect(menu.getByRole('link', { name: /Website development/ })).toBeVisible();
    await expect(menu.getByRole('link', { name: /AI chatbots/ })).toBeVisible();
    await expect(menu.getByRole('link', { name: 'Custom software' })).toBeVisible();
    await expect(menu.getByRole('link', { name: 'Free consultation' })).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(menu).toHaveCount(0);
    await expect(trigger).toBeFocused();
  });

  test('services menu opens on hover and its links work', async ({ page }) => {
    await page.goto('/');
    await page.mouse.move(600, 700);
    await page.getByRole('button', { name: 'Solutions' }).hover();
    const menu = page.getByTestId('services-menu');
    await expect(menu).toBeVisible();
    await menu.getByRole('link', { name: /Mobile app development/ }).click();
    await expect(page).toHaveURL(/\/services\/mobile-app-development\/$/);
    await expect(menu).toHaveCount(0);
  });

  test('home shows three featured projects, Social ScaleX first, confidential work without names', async ({
    page,
  }) => {
    await page.goto('/');
    const names = await page.locator('.proj h3').allTextContents();
    expect(names[0]).toBe('Social ScaleX');
    expect(names).toHaveLength(3);
    // Confidential client names, links and real screenshots never reach the page.
    const html = await page.content();
    for (const hidden of [
      'PraGo',
      'prago.store',
      'Book My Charter',
      'bookmycharter.in',
      'prago-outdoors.webp',
    ])
      expect(html).not.toContain(hidden);
  });

  test('live projects are shown in the owner’s order, confidential ones unnamed', async ({
    page,
  }) => {
    await page.goto('/work/');
    const names = await page.locator('.proj h3').allTextContents();
    expect(names[0]).toBe('Social ScaleX');
    expect(names.length).toBeGreaterThanOrEqual(10);
    expect(await page.locator('.proj--confidential a[href^="http"]').count()).toBe(0);
    const html = await page.content();
    for (const hidden of ['PraGo', 'Book My', 'We One', 'Fly Star', 'CharDham', 'dgcaexam'])
      expect(html).not.toContain(hidden);
    // Every story has its own page, and the filter narrows the gallery.
    await page.getByRole('button', { name: /AI & automation/ }).click();
    await expect(page.locator('[data-cat="website"]').first()).toBeHidden();
    // Cards flip on tap to Before / After, with the link to the full story on the back.
    const card = page.locator('[data-cat="ai"]').first();
    await card.getByRole('button', { name: /show before and after/ }).click();
    await card.getByRole('link', { name: /Read the full story/ }).click();
    await expect(page).toHaveURL(/\/work\/[a-z-]+\/$/);
    await expect(page.getByRole('heading', { name: 'What changed?' })).toBeVisible();
  });

  test('the phone action bar is hidden on desktop and the header shows Call us + Get a quote', async ({
    page,
  }) => {
    await page.goto('/');
    await expect(page.getByRole('navigation', { name: 'Quick contact' })).toBeHidden();
    await expect(
      page.locator('header').getByRole('link', { name: 'Get a free quote' }),
    ).toBeVisible();
    await expect(page.locator('header').getByRole('link', { name: 'Call us' })).toBeVisible();
  });

  test('the how-to-choose guide recommends a platform', async ({ page }) => {
    await page.goto('/services/website-development/');
    const result = page.getByTestId('chooser-result');
    await page.getByRole('radio', { name: 'Updating content myself' }).click();
    await expect(result).toContainText('WordPress');
    await page.getByRole('radio', { name: 'Selling products online' }).click();
    await expect(result).toContainText('Shopify');
    await result.getByRole('link', { name: 'Explore Shopify' }).click();
    await expect(page).toHaveURL(/\/services\/website-development\/shopify\/$/);
  });

  test('breadcrumbs link back up the tree', async ({ page }) => {
    await page.goto('/services/website-development/wordpress/');
    const crumbs = page.getByRole('navigation', { name: 'Breadcrumb' });
    await expect(crumbs.getByRole('link', { name: 'Website development' })).toHaveAttribute(
      'href',
      '/services/website-development/',
    );
    await expect(crumbs.locator('[aria-current="page"]')).toHaveText('WordPress');
  });
});

test.describe('phone', () => {
  test.use({ viewport: { width: 375, height: 740 } });

  test('menu opens, lists services in plain words, closes with Escape and returns focus', async ({
    page,
  }) => {
    await page.goto('/');
    const button = page.getByRole('button', { name: 'Menu' });
    await button.click();
    const mobile = page.getByRole('navigation', { name: 'Mobile' });
    await expect(mobile.getByRole('link', { name: /Website for your business/ })).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(mobile).toHaveCount(0);
    await expect(button).toBeFocused();
  });

  test('a sticky action bar offers Call, WhatsApp and Get a quote', async ({ page }) => {
    await page.goto('/services/ai-chatbots-automation/');
    const bar = page.getByRole('navigation', { name: 'Quick contact' });
    await expect(bar).toBeVisible();
    await expect(bar.getByRole('link', { name: 'Call' })).toHaveAttribute(
      'href',
      'tel:+918077727669',
    );
    await expect(bar.getByRole('link', { name: 'WhatsApp' })).toHaveAttribute(
      'href',
      /^https:\/\/wa\.me\/918077727669\?text=/,
    );
    await expect(bar.getByRole('link', { name: 'Get a quote' })).toHaveAttribute(
      'href',
      '/contact/',
    );
  });
});

test('the phone number and email are not written out (legal pages aside), and no person is named', async ({
  page,
}) => {
  for (const path of ['/', '/services/website-development/', '/contact/', '/about/', '/careers/']) {
    await page.goto(path);
    const text = await page.locator('body').innerText();
    expect(text).not.toContain('80777');
    expect(text).not.toContain('@codemindset.in');
    expect(text).not.toContain('Nikhil');
    await expect(page.locator('footer a[data-contact="call"]')).toHaveText('Call us');
  }
});

test('WhatsApp links carry a page-specific message', async ({ page }) => {
  await page.goto('/services/website-development/');
  const href = await page.locator('main a[data-contact="whatsapp"]').first().getAttribute('href');
  expect(decodeURIComponent(href ?? '')).toContain('I need a website');
});

test('Social ScaleX is disclosed as an owned brand', async ({ page }) => {
  await page.goto('/about/');
  await expect(page.locator('main a[href="https://www.socialscalex.in/"]').first()).toBeVisible();
  await expect(page.locator('footer')).toContainText('is owned by CodeMindset');
});

test.describe('resizing and page changes', () => {
  test('a phone menu left open closes when the window widens to desktop, and the page scrolls again', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 800 });
    await page.goto('/');
    await page.getByRole('button', { name: 'Menu' }).click();
    await expect(page.locator('#mobile-menu')).toBeVisible();
    await page.setViewportSize({ width: 1280, height: 860 });
    await expect(page.locator('#mobile-menu')).toHaveCount(0);
    expect(await page.evaluate(() => document.body.style.overflow)).toBe('');
    // The desktop dropdown still opens normally.
    await page.getByRole('button', { name: 'Solutions' }).click();
    await expect(page.getByTestId('services-menu')).toBeVisible();
    // Narrowing again closes the desktop dropdown.
    await page.setViewportSize({ width: 390, height: 800 });
    await expect(page.getByTestId('services-menu')).toHaveCount(0);
  });

  test('a link clicked far down a page opens the next page at the very top, with content showing', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 860 });
    await page.goto('/');
    await page.mouse.move(640, 500);
    for (let i = 0; i < 10; i++) await page.mouse.wheel(0, 500);
    await page.waitForTimeout(300);
    expect(await page.evaluate(() => scrollY)).toBeGreaterThan(1500);
    const href = await page.evaluate(() => {
      const a = [...document.querySelectorAll<HTMLAnchorElement>('main a[href^="/"]')].find((x) => {
        const r = x.getBoundingClientRect();
        return r.top > 100 && r.bottom < innerHeight - 100 && r.width > 0 && !x.hash;
      });
      a?.setAttribute('data-e2e-target', '');
      return a?.getAttribute('href') ?? null;
    });
    expect(href).not.toBeNull();
    const y = await page.evaluate(() => scrollY);
    // Click in place (a real mouse click may first nudge the page to centre the link).
    await page.evaluate(() => document.querySelector<HTMLElement>('[data-e2e-target]')?.click());
    await expect(page).toHaveURL(new RegExp(`${href}$`));
    // Immediately at the top (no smooth glide through the new page) and the heading is visible.
    await page.waitForTimeout(80);
    expect(await page.evaluate(() => scrollY)).toBe(0);
    await expect(page.locator('main h1')).toBeInViewport();
    // Back returns to where the visitor was.
    await page.goBack();
    await expect.poll(() => page.evaluate(() => scrollY)).toBe(y);
  });

  test('the Social ScaleX card shows the real logo and opens socialscalex.in in a new tab', async ({
    page,
  }) => {
    await page.goto('/about/');
    const card = page.locator('a.brand-card--ssx');
    await expect(card).toHaveAttribute('href', 'https://www.socialscalex.in/');
    await expect(card).toHaveAttribute('target', '_blank');
    const logo = card.getByRole('img', { name: 'Social ScaleX' });
    await logo.scrollIntoViewIfNeeded();
    await expect(logo).toBeVisible();
    // The logo lazy-loads as it nears the screen, so wait for it instead of checking once.
    await expect
      .poll(() => logo.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0))
      .toBe(true);
  });
});

test('prefetch files for dynamic pages load without a redirect loop', async ({ page }) => {
  const res = await page.request.get(
    '/services/website-development/__next.services.$d$hub.__PAGE__.txt',
    {
      maxRedirects: 0,
    },
  );
  expect(res.status()).toBe(200);
});

test('unblurred screenshots of confidential clients are not published', async ({ request }) => {
  for (const f of ['prago-outdoors', 'book-my-charter', 'we-one-aviation', 'social-scalex']) {
    expect((await request.get(`/work/${f}.webp`)).status()).toBe(404);
  }
});
