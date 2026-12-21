import { expect, test } from '@playwright/test';

test('every tap target on a phone is at least 44px', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto('/');
  const small = await page.locator('a:visible, button:visible, select:visible, input:not([type="radio"]):visible').evaluateAll((els) =>
    els.filter((e) => !e.closest('dialog')).map((e) => ({ t: e.textContent?.trim(), r: e.getBoundingClientRect() }))
      .filter(({ r }) => r.height < 43.5 || r.width < 43.5).map(({ t, r }) => `${t} ${r.width}x${r.height}`));
  expect(small).toEqual([]);
});

test('on a short screen the hero buttons stay in view', async ({ page }) => {
  await page.setViewportSize({ width: 844, height: 390 });
  await page.goto('/');
  const box = (await page.locator('.hero .actions').boundingBox())!;
  expect(box.y + box.height).toBeLessThanOrEqual(390);
  expect((await page.getByRole('heading', { level: 1 }).boundingBox())!.y).toBeGreaterThanOrEqual(76);
});

test('the slider marks the photo on screen', async ({ page }) => {
  await page.goto('/#booking');
  const dots = page.locator('.slider .dots i');
  await expect(dots).toHaveCount(4);
  await expect(dots.nth(0)).toHaveClass('on');
  await page.getByRole('button', { name: 'Next photo' }).click();
  await expect(dots.nth(1)).toHaveClass('on');
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('contacts use the whole panel instead of an empty map', async ({ page }) => {
    await page.goto('/');
    const panel = (await page.locator('#contacts .panel').boundingBox())!;
    const info = (await page.locator('#contacts .info').boundingBox())!;
    expect(info.width).toBeGreaterThan(panel.width - 4);
  });

  test('booking photos are still shown', async ({ page }) => {
    await page.goto('/');
    const img = page.locator('.slider img').first();
    await img.scrollIntoViewIfNeeded();
    await expect.poll(() => img.evaluate((e: HTMLImageElement) => e.naturalWidth)).toBeGreaterThan(0);
    expect((await img.boundingBox())!.height).toBeGreaterThan(300);
  });
});
