import { describe, expect, it } from 'vitest';
import { pensionCalculator } from './index';

const baseInput = {
  currentAge: 60,
  retireAge: '60' as const,
  monthlyBase: 10000,
  paidYears: 30,
  totalYears: 30,
  socialAverageWage: 10000,
  accountBalance: 0,
  contributionIndex: 1,
  accountRate: 3,
};

function valueOf(label: string, input = baseInput): string {
  const result = pensionCalculator.calculate(input);
  return result.summary.find((item) => item.label === label)?.value ?? '';
}

describe('退休金测算', () => {
  it('基础养老金按公式计算：社平工资 × 缴费年限 × 1%', () => {
    expect(valueOf('基础养老金')).toContain('3,000.00');
  });

  it('个人账户余额为 0 且已到退休年龄时，个人账户养老金为 0', () => {
    expect(valueOf('个人账户养老金')).toContain('0.00');
    expect(valueOf('预计月养老金')).toContain('3,000.00');
  });

  it('60 岁退休计发月数为 139', () => {
    expect(valueOf('计发月数')).toContain('139');
  });

  it('个人账户余额按记账利率复利增长', () => {
    const value = valueOf('退休时个人账户累计', {
      ...baseInput,
      currentAge: 35,
      retireAge: '60',
      accountBalance: 80000,
      monthlyBase: 0,
    });
    expect(value).not.toContain('80,000.00');
  });

  it('拒绝累计缴费年限小于已缴费年限', () => {
    expect(() => pensionCalculator.calculate({
      ...baseInput,
      paidYears: 35,
      totalYears: 30,
    })).toThrow();
  });
});
