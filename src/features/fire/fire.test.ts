import { describe, expect, it } from 'vitest';
import { calculateFire } from './index';

const base = {
  monthlyExpense: 10000,
  currentAge: 30,
  currentAssets: 0,
  annualSavings: 0,
  annualReturn: 0,
  inflation: 0,
  withdrawalRate: 4,
};

describe('FIRE 退休规划', () => {
  it('按 4% 法则计算目标资产', () => {
    const result = calculateFire(base);
    expect(result.targetToday).toBe(3000000);
    expect(result.achievedYear).toBeNull();
  });

  it('无通胀无收益时按年储蓄推算达成时间', () => {
    const result = calculateFire({ ...base, annualSavings: 1000000 });
    expect(result.achievedYear).toBe(3);
    expect(result.rows[2].age).toBe(33);
  });

  it('目标资产随通胀逐年增长', () => {
    const result = calculateFire({ ...base, inflation: 3 });
    expect(result.rows[0].target).toBeGreaterThan(3000000);
  });
});
