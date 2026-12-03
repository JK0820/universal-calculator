import { describe, expect, it } from 'vitest';
import { mortgageCalculator } from './index';

const defaultInput = {
  commercialAmount: 80,
  fundAmount: 50,
  commercialRate: 3.5,
  fundRate: 2.85,
  years: 30,
  method: 'equal-payment' as const,
};

describe('房贷计算器模块', () => {
  it('默认组合贷输出完整年度明细与图表', () => {
    const result = mortgageCalculator.calculate(defaultInput);
    expect(result.summary.length).toBeGreaterThanOrEqual(4);
    expect(result.table?.rows).toHaveLength(30);
    expect(result.chart?.points).toHaveLength(30);
    expect(result.summary[0].value).toContain('元');
  });

  it('等额本金模式输出首月与末月月供', () => {
    const result = mortgageCalculator.calculate({
      ...defaultInput,
      method: 'equal-principal' as const,
    });
    const labels = result.summary.map((item) => item.label);
    expect(labels).toContain('首月月供');
    expect(labels).toContain('末月月供');
  });

  it('两类贷款金额都为 0 时抛出友好错误', () => {
    expect(() => mortgageCalculator.calculate({
      ...defaultInput,
      commercialAmount: 0,
      fundAmount: 0,
    })).toThrow(/至少填写一项/);
  });
});
