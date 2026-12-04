import { describe, expect, it } from 'vitest';
import { calculateWaterIntake } from './index';

describe('calculateWaterIntake', () => {
  it('65kg medium normal = 65*35 ml', () => {
    const r = calculateWaterIntake({ weight: 65, activity: 'medium', climate: 'normal', cups: 0 });
    expect(r.totalMl).toBeCloseTo(65 * 35, 1);
    expect(r.totalLiters).toBeCloseTo(2.275, 2);
  });

  it('hot climate adds 5ml/kg', () => {
    const n = calculateWaterIntake({ weight: 60, activity: 'low', climate: 'normal', cups: 0 });
    const h = calculateWaterIntake({ weight: 60, activity: 'low', climate: 'hot', cups: 0 });
    expect(h.totalMl - n.totalMl).toBeCloseTo(300, 1);
  });

  it('gap computed from cups', () => {
    const r = calculateWaterIntake({ weight: 60, activity: 'low', climate: 'normal', cups: 2 });
    expect(r.currentMl).toBe(500);
    expect(r.gapMl).toBeCloseTo(60 * 30 - 500, 1);
  });
});
