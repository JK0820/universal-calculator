import { describe, expect, it } from 'vitest';
import { installmentValues } from './index';

describe('信用卡分期计算器', () => {
  it('每期手续费与总手续费计算正确', () => {
    const v = installmentValues({ amount: 12000, months: 12, feeRate: 0.6 });
    expect(v.monthlyFee).toBe(72);
    expect(v.totalFee).toBe(864);
    expect(v.monthlyPayment).toBe(1072);
  });

  it('真实年化利率显著高于名义年化', () => {
    const v = installmentValues({ amount: 12000, months: 12, feeRate: 0.6 });
    expect(v.nominalApr).toBe(7.2);
    expect(v.realApr).toBeGreaterThan(12);
    expect(v.realApr).toBeLessThan(15);
  });

  it('期数越长真实利率与名义利率差距越大', () => {
    const short = installmentValues({ amount: 12000, months: 3, feeRate: 0.6 });
    const long = installmentValues({ amount: 12000, months: 24, feeRate: 0.6 });
    expect(long.realApr).toBeGreaterThan(short.realApr);
  });
});
