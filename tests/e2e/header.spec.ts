import { expect, test } from '@playwright/test';

test('shows nav and language switcher', async ({ page }) => {
  await page.goto('/');
  const header = page.locator('header.site');
  for (const name of ['Services', 'Contacts', 'Book a visit', 'RU'])
    await expect(header.getByRole('link', { name, exact: true })).toBeVisible();
  expect((await header.boundingBox())!.height).toBe(84);
  await page.evaluate(() => { document.body.style.minHeight = '3000px'; window.scrollTo(0, 600); });
  await expect(header).toHaveClass(/is-scrolled/);
  expect((await header.boundingBox())!.y).toBe(0);
});

test('switches to russian subdomain keeping anchor', async ({ page }) => {
  await page.goto('/#contacts');
  await page.locator('header.site').getByRole('link', { name: 'RU' }).click();
  await expect(page).toHaveURL('http://localhost:4322/#contacts');
  await expect(page.locator('html')).toHaveAttribute('lang', 'ru');
});

test.describe('phone', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test('menu opens full screen and traps focus', async ({ page }) => {
    await page.goto('/');
    const button = page.getByRole('button', { name: 'Menu' });
    await button.click();
    const menu = page.locator('dialog#menu');
    await expect(menu).toBeVisible();
    await expect(button).toHaveAttribute('aria-expanded', 'true');
    expect((await menu.boundingBox())!.width).toBe(390);
    for (let i = 0; i < 10; i++) {
      await page.keyboard.press('Tab');
      expect(await page.evaluate(() => !!document.activeElement?.closest('#menu'))).toBe(true);
    }
    await page.keyboard.press('Escape');
    await expect(menu).toBeHidden();
    await expect(button).toBeFocused();
    await expect(button).toHaveAttribute('aria-expanded', 'false');
  });

  test('menu releases scroll', async ({ page }) => {
    await page.goto('/');
    const menu = page.locator('dialog#menu');
    const overflow = () => page.evaluate(() => getComputedStyle(document.body).overflow);
    await page.getByRole('button', { name: 'Menu' }).click();
    await menu.getByRole('link', { name: 'Services' }).click();
    await expect(menu).toBeHidden();
    expect(await overflow()).not.toBe('hidden');
    await page.getByRole('button', { name: 'Menu' }).click();
    await page.setViewportSize({ width: 1440, height: 900 });
    await expect(menu).toBeHidden();
    expect(await overflow()).not.toBe('hidden');
  });
});
