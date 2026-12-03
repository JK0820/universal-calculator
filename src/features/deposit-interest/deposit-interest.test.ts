import { describe, expect, it } from 'vitest';
import { calculateDeposit, depositInterestCalculator } from './index';

describe('存款利息计算器', () => {
  it('单利按 本金×利率×年限 计算', () => {
    const result = calculateDeposit({ principal: 100000, rate: 2.35, years: 3, method: 'single' });
    expect(result.interest).toBe(7050);
    expect(result.final).toBe(107050);
  });

  it('复利利息高于同参数单利', () => {
    const single = calculateDeposit({ principal: 100000, rate: 2.35, years: 3, method: 'single' });
    const yearly = calculateDeposit({ principal: 100000, rate: 2.35, years: 3, method: 'yearly' });
    expect(yearly.interest).toBeGreaterThan(single.interest);
    expect(yearly.final).toBeGreaterThan(107000);
  });

  it('模块注册信息完整', () => {
    expect(depositInterestCalculator.id).toBe('deposit-interest');
    expect(depositInterestCalculator.category).toBe('finance');
    expect(depositInterestCalculator.fields).toHaveLength(4);
  });
});
