import { expect, test } from '@playwright/test';

const BOOKING = 'https://n919481.alteg.io/company/867549';

test('every booking button opens the salon booking page', async ({ page }) => {
  await page.goto('/');
  for (const s of ['header.site .book', '.hero .actions a >> nth=0', '#booking .btn', 'footer a >> text=Book a visit']) {
    const link = page.locator(s);
    await expect(link).toHaveAttribute('href', BOOKING);
    await expect(link).toHaveAttribute('target', '_blank');
  }
  await expect(page.locator('.sticky-book')).toHaveAttribute('href', BOOKING);
  await expect(page.locator('#booking form')).toHaveCount(0);
});

test('the booking block opens the page in a new tab', async ({ page, context }) => {
  await context.route('https://n919481.alteg.io/**', (r) => r.fulfill({ body: 'ok', contentType: 'text/html' }));
  await page.goto('/#booking');
  const [tab] = await Promise.all([context.waitForEvent('page'), page.getByRole('link', { name: 'Book online' }).click()]);
  expect(tab.url()).toBe(BOOKING);
});

test('the site shows the address, phone and hours from the booking page', async ({ page }) => {
  await page.goto('/');
  const block = page.locator('#contacts');
  await expect(block).toContainText('Ayiou Athanasiou, 59');
  await expect(block).toContainText('+357 97 445595');
  await expect(block).toContainText('10:00–20:00');
  await expect(page.locator('body')).not.toContainText(/Athanasiou, 62|skin care/i);
});

test('the photo slider moves with its buttons', async ({ page }) => {
  await page.goto('/#booking');
  const track = page.locator('.slider .track');
  const at = () => track.evaluate((e) => Math.round(e.scrollLeft / e.clientWidth));
  await expect(track.locator('.slide')).toHaveCount(4);
  await page.getByRole('button', { name: 'Next photo' }).click();
  await expect.poll(at).toBe(1);
  await page.getByRole('button', { name: 'Previous photo' }).click();
  await expect.poll(at).toBe(0);
  await page.getByRole('button', { name: 'Previous photo' }).click();
  await expect.poll(at).toBe(3);
});
