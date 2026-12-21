import { expect, test } from '@playwright/test';

const EN = 'http://localhost:4321/';
const RU = 'http://localhost:4322/';

test('each version has its own metadata', async ({ page }) => {
  const seen: string[] = [];
  for (const url of [EN, RU]) {
    await page.goto(url);
    seen.push(`${await page.title()}|${await page.locator('meta[name="description"]').getAttribute('content')}`);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', url);
    await expect(page.locator('link[hreflang="en"][rel="alternate"]')).toHaveAttribute('href', EN);
    await expect(page.locator('link[hreflang="ru"][rel="alternate"]')).toHaveAttribute('href', RU);
    await expect(page.locator('link[hreflang="x-default"]')).toHaveAttribute('href', EN);
  }
  expect(new Set(seen).size).toBe(2);
});

test('no horizontal scroll at any width in either language', async ({ page }) => {
  for (const width of [390, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    for (const url of [EN, RU]) {
      await page.goto(url);
      expect(await page.evaluate(() => document.documentElement.scrollWidth), `${url} @${width}`).toBe(width);
    }
  }
});

test('header items do not overlap on tablet', async ({ page }) => {
  await page.setViewportSize({ width: 768, height: 900 });
  for (const url of [EN, RU]) {
    await page.goto(url);
    const boxes = await page.locator('header.site :is(.logo, .links a, .lang, .book)').evaluateAll((els) =>
      els.map((e) => { const r = e.getBoundingClientRect(); return { left: r.left, right: r.right, h: r.height }; }));
    for (let i = 1; i < boxes.length; i++) expect(boxes[i].left).toBeGreaterThanOrEqual(boxes[i - 1].right);
    for (const b of boxes) expect(b.h).toBeLessThanOrEqual(48);
  }
});

test('two actions from a price to the booking page, with a clean console', async ({ page, context }) => {
  const errors: string[] = [];
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  page.on('pageerror', (e) => errors.push(e.message));
  // Сеть наружу в тесте не нужна.
  await context.route('https://n919481.alteg.io/**', (r) => r.fulfill({ body: 'ok', contentType: 'text/html' }));
  await page.goto('/');
  await page.locator('#price-list a[data-service="haircut"]').click();
  const [tab] = await Promise.all([context.waitForEvent('page'), page.locator('#booking .btn').click()]);
  expect(tab.url()).toContain('alteg.io/company/867549');
  await page.waitForLoadState('networkidle');
  expect(errors).toEqual([]);
});

test('keyboard reaches header, services, form and footer with a visible outline', async ({ page }) => {
  await page.goto('/');
  const reached = new Set<string>();
  for (let i = 0; i < 80; i++) {
    await page.keyboard.press('Tab');
    const at = await page.evaluate(() => {
      const el = document.activeElement as HTMLElement;
      const area = el.closest('header.site, #services, #booking, #contacts');
      return { area: area ? area.id || 'header' : '', outline: getComputedStyle(el).outlineStyle, tag: el.tagName };
    });
    if (at.tag === 'BODY') continue;
    expect(at.outline, at.tag).not.toBe('none');
    if (at.area) reached.add(at.area);
  }
  expect([...reached].sort()).toEqual(['booking', 'contacts', 'header', 'services']);
});
