import { expect, test } from '@playwright/test';

const row = (page: import('@playwright/test').Page, id: string) => page.locator(`#price-list a[data-service="${id}"]`);

test('shows hair prices by default and switches by tab and arrows', async ({ page }) => {
  await page.goto('/');
  const hair = page.getByRole('tab', { name: 'Hair' });
  await expect(hair).toHaveAttribute('aria-selected', 'true');
  await expect(row(page, 'haircut')).toContainText('Haircut');
  await expect(row(page, 'haircut')).toContainText('from €65');
  await expect(row(page, 'coloring')).toContainText('from €219');
  await expect(row(page, 'manicure')).toBeHidden();

  await page.getByRole('tab', { name: 'Make-up' }).click();
  await expect(row(page, 'evening-makeup')).toContainText('from €150');

  await hair.click();
  await page.keyboard.press('ArrowRight');
  await expect(page.getByRole('tab', { name: 'Nails' })).toBeFocused();
  await expect(row(page, 'manicure')).toBeVisible();
  await page.keyboard.press('ArrowLeft');
  await expect(row(page, 'haircut')).toBeVisible();
});

const rects = (page: import('@playwright/test').Page, selector: string) =>
  page.locator(selector).evaluateAll((els) => els.map((e) => e.getBoundingClientRect().toJSON()));

test('three cards summarise the services and lead to booking', async ({ page }) => {
  await page.goto('/');
  const cards = page.locator('#services .card');
  await expect(cards).toHaveCount(3);
  await expect(cards.nth(0)).toContainText('01');
  await expect(cards.nth(0)).toContainText('from €35');
  await expect(cards.nth(1)).toContainText('from €55');
  await expect(cards.nth(2)).toContainText('from €35');
  for (const card of await cards.all()) await expect(card).toHaveAttribute('href', '#booking');
  await cards.nth(1).click();
  await expect(page).toHaveURL(/#booking$/);
});

test('russian cards show russian prices', async ({ page }) => {
  await page.goto('http://localhost:4322/');
  await expect(page.locator('#services .card').nth(2)).toContainText('от 35 €');
});

for (const width of [1440, 768]) {
  test(`cards stand in one equal row at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    const boxes = await rects(page, '#services .card');
    expect(new Set(boxes.map((b) => Math.round(b.bottom))).size).toBe(1);
    expect(new Set(boxes.map((b) => Math.round(b.width))).size).toBe(1);
  });
}

test('filter lines up with the section heading', async ({ page }) => {
  await page.goto('/');
  const [title] = await rects(page, '#services h2');
  const [tab] = await rects(page, '#services [data-tab="hair"]');
  expect(Math.round(tab.left)).toBe(Math.round(title.left));
});

test('on phones every tab is reachable and the page does not scroll sideways', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const last = page.getByRole('tab').last();
  await last.click();
  await expect(last).toBeInViewport();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('lists all the main services', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('#price-list a[data-service]:visible')).toHaveCount(22);
  });
});
