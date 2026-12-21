import { expect, test } from '@playwright/test';

for (const [width, height] of [[1440, 900], [390, 844]]) {
  test(`hero photo fills the first screen and the buttons follow the text at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Beauty, unhurried');
    const view = await page.evaluate(() => document.documentElement.clientWidth);
    const photo = (await page.locator('.hero-photo').boundingBox())!;
    expect(Math.round(photo.width)).toBe(view);
    expect(Math.round(photo.y + photo.height)).toBeGreaterThanOrEqual(height - 1);
    const lead = (await page.locator('.hero .lead').boundingBox())!;
    const actions = (await page.locator('.hero .actions').boundingBox())!;
    expect(actions.y - (lead.y + lead.height)).toBeLessThanOrEqual(40);
    expect(actions.y + actions.height).toBeLessThan(height * 0.85);
  });
}

test('loads nothing from other hosts', async ({ page }) => {
  const hosts = new Set<string>();
  page.on('request', (r) => hosts.add(new URL(r.url()).host));
  await page.goto('/');
  await page.waitForLoadState('networkidle');
  expect([...hosts]).toEqual(['localhost:4321']);
});
