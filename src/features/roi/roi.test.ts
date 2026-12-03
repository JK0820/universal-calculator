import { describe, expect, it } from 'vitest';
import { calculateRoi } from './index';

describe('投资回报率计算', () => {
  it('计算总收益率与年化收益率', () => {
    const result = calculateRoi({ initial: 10000, finalValue: 15000, years: 5 });
    expect(result.totalReturn).toBe(50);
    expect(result.annualized).toBeCloseTo(8.45, 1);
  });

  it('亏损时收益率为负', () => {
    const result = calculateRoi({ initial: 10000, finalValue: 8000, years: 2 });
    expect(result.totalReturn).toBe(-20);
    expect(result.profit).toBe(-2000);
  });

  it('投资倍率正确', () => {
    const result = calculateRoi({ initial: 10000, finalValue: 30000, years: 10 });
    expect(result.multiple).toBe(3);
  });
});
