import { describe, expect, it } from 'vitest';
import { calculateInflation } from './index';

describe('通货膨胀计算', () => {
  it('按固定通胀率计算名义金额与购买力', () => {
    const result = calculateInflation({ amount: 100, years: 10, rate: 3 });
    expect(result.futureNominal).toBeCloseTo(134.39, 1);
    expect(result.futurePurchasingPower).toBeCloseTo(74.41, 1);
  });

  it('零通胀时金额不变', () => {
    const result = calculateInflation({ amount: 1000, years: 20, rate: 0 });
    expect(result.futureNominal).toBe(1000);
    expect(result.futurePurchasingPower).toBe(1000);
  });

  it('逐年明细按最小年数限制生成', () => {
    const calculator = calculateInflation;
    expect(calculator({ amount: 1, years: 0, rate: 2 }).factor).toBe(1);
  });
});
