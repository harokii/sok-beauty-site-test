import { expect, test, type Page } from '@playwright/test';

// Состояние раскрытия: для текста — сам элемент, для фото — обрезаемое содержимое.
const states = (page: Page) =>
  page.locator('[data-reveal]').evaluateAll((els) =>
    els.map((el) => {
      const target = el.getAttribute('data-reveal') === 'photo' ? el.firstElementChild! : el;
      const s = getComputedStyle(target);
      return { opacity: s.opacity, clip: s.clipPath, visible: el.classList.contains('is-visible') };
    }),
  );
const shown = (s: { opacity: string; clip: string }) => s.opacity === '1' && ['none', 'inset(0px)'].includes(s.clip);

async function scrollThrough(page: Page) {
  const blocks = page.locator('[data-reveal]');
  for (let i = 0; i < (await blocks.count()); i++) {
    await blocks.nth(i).evaluate((el) => el.scrollIntoView({ block: 'center' }));
    await expect(blocks.nth(i)).toHaveClass(/is-visible/);
  }
}

test('reveals every block once it has been on screen', async ({ page }) => {
  await page.goto('/');
  expect((await states(page)).some((s) => !s.visible && !shown(s))).toBe(true);
  await scrollThrough(page);
  await expect.poll(async () => (await states(page)).every((s) => s.visible && shown(s))).toBe(true);
});

test('price row shifts on hover', async ({ page }) => {
  await page.goto('/');
  const row = page.locator('#price-list a[data-service="haircut"]');
  await row.hover();
  await expect(row).toHaveCSS('padding-left', '12px');
});

test('a service card lifts on hover', async ({ page }) => {
  await page.goto('/');
  const card = page.locator('#services .card').first();
  await card.hover();
  await expect(card).toHaveCSS('transform', 'matrix(1, 0, 0, 1, 0, -6)');
});

test.describe('reduced motion', () => {
  test.use({ contextOptions: { reducedMotion: 'reduce' } });
  test('shows everything at once and stands still', async ({ page }) => {
    await page.goto('/');
    expect((await states(page)).every(shown)).toBe(true);
    const card = page.locator('#services .card').first();
    await card.hover();
    await expect(card).toHaveCSS('transform', 'none');
    for (const selector of ['.hero-photo img', '.backdrop svg'])
      await expect(page.locator(selector).first()).toHaveCSS('animation-name', 'none');
  });
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('shows everything', async ({ page }) => {
    await page.goto('/');
    const all = await states(page);
    expect(all.length).toBeGreaterThan(5);
    expect(all.every(shown)).toBe(true);
  });
});
