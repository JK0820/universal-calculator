import { describe, expect, it } from 'vitest';
import { calculateBloodPressure } from './index';

describe('calculateBloodPressure', () => {
  it('118/76 is normal', () => {
    const r = calculateBloodPressure({ systolic: 118, diastolic: 76, age: 35 });
    expect(r.level.label).toBe('正常血压');
  });

  it('150/95 is hypertension stage 1', () => {
    const r = calculateBloodPressure({ systolic: 150, diastolic: 95, age: 50 });
    expect(r.level.label).toContain('1 级');
  });

  it('185/115 is stage 3', () => {
    const r = calculateBloodPressure({ systolic: 185, diastolic: 115, age: 60 });
    expect(r.level.label).toContain('3 级');
  });

  it('MAP and pulse pressure', () => {
    const r = calculateBloodPressure({ systolic: 120, diastolic: 80, age: 30 });
    expect(r.pulsePressure).toBe(40);
    expect(r.map).toBeCloseTo(80 + 40 / 3, 1);
  });
});
