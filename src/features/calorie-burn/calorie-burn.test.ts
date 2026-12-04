import { describe, expect, it } from 'vitest';
import { calculateCalorieBurn } from './index';

describe('calculateCalorieBurn', () => {
  it('run 30min 65kg ≈ 8.3*65*0.5', () => {
    const r = calculateCalorieBurn({ activity: 'run', weight: 65, minutes: 30 });
    expect(r.kcal).toBeCloseTo(8.3 * 65 * 0.5, 1);
    expect(r.met).toBe(8.3);
  });

  it('longer duration burns more', () => {
    const short = calculateCalorieBurn({ activity: 'walk', weight: 70, minutes: 20 });
    const long = calculateCalorieBurn({ activity: 'walk', weight: 70, minutes: 60 });
    expect(long.kcal).toBeGreaterThan(short.kcal);
    expect(long.kcal).toBeCloseTo(short.kcal * 3, 1);
  });
});
