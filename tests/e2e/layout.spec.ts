import { expect, test } from '@playwright/test';

test('the header floats as glass over the hero and turns light on scroll', async ({ page }) => {
  await page.goto('/');
  const bar = page.locator('header.site .bar');
  const look = () => bar.evaluate((e) => {
    const s = getComputedStyle(e);
    return { bg: s.backgroundColor, color: s.color, radius: parseFloat(s.borderTopLeftRadius) };
  });
  expect(Math.round((await page.locator('.hero-photo').boundingBox())!.y)).toBe(0);
  expect((await bar.boundingBox())!.x).toBeGreaterThan(0);
  await expect.poll(async () => (await look()).color).toBe('rgb(244, 238, 228)');
  expect((await look()).radius).toBeGreaterThanOrEqual(16);
  await page.evaluate(() => window.scrollTo(0, 600));
  await expect.poll(async () => (await look()).color).toBe('rgb(43, 42, 39)');
  expect((await look()).bg).toBe('rgba(250, 247, 242, 0.9)');
});

test('the header offers the phone, WhatsApp, the map and the price list', async ({ page }) => {
  await page.goto('/');
  const header = page.locator('header.site');
  await expect(header.getByRole('link', { name: '+357 97 445595' })).toBeVisible();
  await expect(header.getByRole('link', { name: 'WhatsApp' })).toHaveAttribute('href', 'https://wa.me/35797445595');
  await expect(header.getByRole('link', { name: 'Open on the map' })).toBeVisible();
  await expect(header.getByRole('link', { name: 'Price list' })).toHaveAttribute('href', '#price-list');
});

for (const width of [1440, 390]) {
  test(`sections follow each other closely at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    const box = async (s: string) => (await page.locator(s).boundingBox())!;
    const list = await box('#price-list');
    const booking = await box('#booking .panel');
    const contacts = await box('#contacts .panel');
    expect(booking.y - (list.y + list.height)).toBeLessThanOrEqual(96);
    expect(contacts.y - (booking.y + booking.height)).toBeLessThanOrEqual(96);
  });
}

test('contacts have the same waves in the background', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#contacts .backdrop path')).toHaveCount(5);
});
