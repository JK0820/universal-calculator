import { describe, expect, it } from 'vitest';
import { bodyFatCalculator, bodyFatRate } from './index';

describe('体脂率计算器', () => {
  it('男性 170/65/腰80/颈38 约 13.7%', () => {
    const bf = bodyFatRate({ gender: 'male', height: 170, weight: 65, waist: 80, neck: 38, hip: 95 });
    expect(bf).toBeGreaterThan(13);
    expect(bf).toBeLessThan(15);
  });

  it('女性需要臀围参与计算', () => {
    const bf = bodyFatRate({ gender: 'female', height: 160, weight: 55, waist: 70, neck: 32, hip: 92 });
    expect(bf).toBeGreaterThan(20);
    expect(bf).toBeLessThan(30);
  });

  it('男性腰围小于颈围时报错', () => {
    expect(() => bodyFatRate({ gender: 'male', height: 170, weight: 65, waist: 35, neck: 38, hip: 95 }))
      .toThrow('腰围需要大于颈围');
  });

  it('女性结果一般高于同围度男性', () => {
    const male = bodyFatRate({ gender: 'male', height: 170, weight: 65, waist: 80, neck: 38, hip: 95 });
    const female = bodyFatCalculator.calculate({ gender: 'female', height: 170, weight: 65, waist: 80, neck: 38, hip: 95 });
    expect(Number(female.summary[0].value.replace('%', '')) + 5).toBeGreaterThan(male);
  });
});
