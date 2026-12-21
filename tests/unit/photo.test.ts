import { expect, it } from 'vitest';
import { fillsFullWidth } from '../../src/lib/photo';

it('keeps a weak wide shot inside the container instead of stretching it', () => {
  expect(fillsFullWidth(undefined)).toBe(true); // блок-заглушка
  expect(fillsFullWidth(1440)).toBe(true);
  expect(fillsFullWidth(1000)).toBe(false);
});
