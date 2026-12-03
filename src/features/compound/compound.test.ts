import { describe, expect, it } from 'vitest';
import { calculateCompound } from './index';

describe('复利定投计算', () => {
  it('每月定投 1000 元、年化 6%、10 年终值约 163879 元', () => {
    const result = calculateCompound({ initial: 0, monthly: 1000, years: 10, annualRate: 6 });
    expect(result.finalValue).toBeCloseTo(163879, 0);
    expect(result.totalContributed).toBe(120000);
  });

  it('零收益率时终值等于累计投入', () => {
    const result = calculateCompound({ initial: 10000, monthly: 1000, years: 5, annualRate: 0 });
    expect(result.finalValue).toBe(70000);
    expect(result.profit).toBe(0);
  });

  it('年度明细期数与投资年限一致', () => {
    const result = calculateCompound({ initial: 0, monthly: 100, years: 20, annualRate: 5 });
    expect(result.rows).toHaveLength(20);
  });
});
