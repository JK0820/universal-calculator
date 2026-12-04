import { describe, expect, it } from 'vitest';
import { calculateIdealWeight } from './index';

describe('calculateIdealWeight', () => {
  it('male 170cm Devine ~61.3kg', () => {
    const r = calculateIdealWeight({ gender: 'male', height: 170 });
    expect(r.devine).toBeCloseTo(50 + 2.3 * (170 / 2.54 - 60), 1);
    expect(r.devine).toBeGreaterThan(55);
    expect(r.devine).toBeLessThan(70);
  });

  it('female uses lower baseline', () => {
    const m = calculateIdealWeight({ gender: 'male', height: 165 });
    const f = calculateIdealWeight({ gender: 'female', height: 165 });
    expect(f.devine).toBeLessThan(m.devine);
  });

  it('healthy BMI range matches 18.5-23.9', () => {
    const r = calculateIdealWeight({ gender: 'male', height: 170 });
    const h2 = 1.7 * 1.7;
    expect(r.healthyMin).toBeCloseTo(18.5 * h2, 1);
    expect(r.healthyMax).toBeCloseTo(23.9 * h2, 1);
  });
});
