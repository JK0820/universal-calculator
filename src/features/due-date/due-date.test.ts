import { describe, expect, it } from 'vitest';
import { calculateDueDate } from './index';

describe('calculateDueDate', () => {
  it('Naegele rule +280 days', () => {
    const r = calculateDueDate({ lastPeriod: '2026-03-01' });
    expect(r.due).toBe('2026-12-06');
  });

  it('computes gestation weeks', () => {
    const r = calculateDueDate({ lastPeriod: '2026-03-01' });
    expect(r.gestationDays).toBeGreaterThanOrEqual(0);
    expect(r.gestationWeeks).toBe(Math.floor(r.gestationDays / 7));
    expect(['孕早期', '孕中期', '孕晚期']).toContain(r.trimester);
  });
});
