import { describe, expect, it } from 'vitest';
import { calculateIncomeTax } from './index';

const base = {
  monthlySalary: 15000,
  months: 12,
  bonus: 30000,
  monthlySocial: 2000,
  monthlySpecial: 2000,
  monthlyOther: 0,
};

describe('个人所得税计算', () => {
  it('综合所得按年度税率表计算', () => {
    const result = calculateIncomeTax(base);
    expect(result.taxable).toBe(72000);
    expect(result.salaryTax).toBe(4680);
  });

  it('收入低于起征点时税额为 0', () => {
    const result = calculateIncomeTax({
      ...base,
      monthlySalary: 5000,
      bonus: 0,
      monthlySocial: 0,
      monthlySpecial: 0,
    });
    expect(result.totalTax).toBe(0);
  });

  it('年终奖按月度税率表单独计税', () => {
    const result = calculateIncomeTax({
      ...base,
      monthlySalary: 0,
      monthlySocial: 0,
      monthlySpecial: 0,
      bonus: 36000,
    });
    expect(result.bonusTax).toBe(1080);
  });
});
