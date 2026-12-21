import { expect, test } from '@playwright/test';

test('contacts block states only known facts', async ({ page }) => {
  await page.goto('/');
  const block = page.locator('#contacts');
  await expect(block).toContainText('Ayiou Athanasiou, 59');
  await expect(block).toContainText('Open 10:00–20:00');
  await expect(block).not.toContainText(/years|awards/i);
  await expect(block.locator('a[href="tel:+35797445595"]').first()).toBeVisible();
  await expect(block.locator('a[href="https://wa.me/35797445595"]')).toBeVisible();
  await expect(block.getByRole('link', { name: 'Get directions' })).toHaveAttribute('href', /google\.com\/maps\/dir/);
});

test('the map loads only after the visitor asks for it', async ({ page, context }) => {
  await context.route('https://www.google.com/**', (r) => r.fulfill({ body: 'ok', contentType: 'text/html' }));
  await page.goto('/');
  await expect(page.locator('iframe')).toHaveCount(0);
  await page.getByRole('button', { name: 'Show map' }).click();
  const map = page.locator('#contacts iframe');
  await expect(map).toHaveAttribute('src', /google\.com\/maps\?q=.*output=embed/);
  await expect(map).toHaveAttribute('title', 'Sok Beauty on the map');
  await expect(map).toBeFocused();
});

test('phone has a sticky booking button that steps aside', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const sticky = page.locator('.sticky-book');
  await expect(sticky).toBeVisible();
  const box = (await sticky.boundingBox())!;
  expect(box.height).toBeGreaterThanOrEqual(44);
  expect(box.y + box.height).toBeGreaterThan(844 - 24);

  await page.locator('#booking').scrollIntoViewIfNeeded();
  await page.evaluate(() => document.querySelector('#booking')!.scrollIntoView());
  await expect(sticky).toBeHidden();

  // На высоком экране форма видна даже в самом низу; берём низкий, где она уже ушла.
  await page.setViewportSize({ width: 390, height: 500 });
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await expect(sticky).toBeVisible();
  const last = (await page.locator('footer a').last().boundingBox())!;
  expect(last.y + last.height).toBeLessThanOrEqual((await sticky.boundingBox())!.y);
});

test('sticky button is not used on desktop', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.sticky-book')).toBeHidden();
});

