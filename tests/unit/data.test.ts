import { describe, expect, it } from 'vitest';
import { DIRECTIONS, SERVICES } from '../../src/data/salon';
import { t } from '../../src/i18n';

describe('salon data', () => {
  it('takes the starting prices from the booking page', () => {
    const price = Object.fromEntries(SERVICES.map((s) => [s.id, s.priceFrom]));
    expect(price).toMatchObject({ haircut: 65, coloring: 219, 'manicure-luxio': 75, 'pedicure-luxio': 80, brows: 125, 'evening-makeup': 150 });
    expect(SERVICES).toHaveLength(22);
  });
  it('has a service in every direction', () => {
    expect(DIRECTIONS.every((d) => SERVICES.some((s) => s.direction === d))).toBe(true);
  });
  it('names every service in both languages', () => {
    for (const l of ['en', 'ru'] as const)
      for (const s of SERVICES) expect(t(l).service[s.id]).toBeTruthy();
  });
  it('formats prices per language', () => {
    expect(t('en').services.price(65)).toBe('from €65');
    expect(t('ru').services.price(65)).toBe('от 65 €');
  });
});
