import { describe, expect, it } from 'vitest';
import { calculateMenstrual } from './index';

describe('calculateMenstrual', () => {
  it('next period = last + cycle', () => {
    const r = calculateMenstrual({ lastPeriod: '2026-05-20', cycleLength: 28, periodDays: 5 });
    expect(r.nextPeriod).toBe('2026-06-17');
    expect(r.nextNextPeriod).toBe('2026-07-15');
  });

  it('ovulation is 14 days before next period', () => {
    const r = calculateMenstrual({ lastPeriod: '2026-05-20', cycleLength: 28, periodDays: 5 });
    expect(r.ovulation).toBe('2026-06-03');
    expect(r.fertileStart).toBe('2026-05-29');
    expect(r.fertileEnd).toBe('2026-06-04');
  });

  it('period end = last + days - 1', () => {
    const r = calculateMenstrual({ lastPeriod: '2026-05-20', cycleLength: 28, periodDays: 5 });
    expect(r.periodEnd).toBe('2026-05-24');
  });
});
