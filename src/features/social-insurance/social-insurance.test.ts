import { describe, expect, it } from 'vitest';
import { socialInsuranceCalculator } from './index';

const input = socialInsuranceCalculator.defaults;

describe('社保公积金计算', () => {
  it('个人与单位缴纳合计正确', () => {
    const result = socialInsuranceCalculator.calculate(input);
    expect(result.summary[0].value).toContain('2,250.00');
    expect(result.summary[1].value).toContain('3,950.00');
    expect(result.table?.rows).toHaveLength(7);
  });

  it('缴费基数为 0 时各项缴纳为 0', () => {
    const result = socialInsuranceCalculator.calculate({ ...input, base: 0 });
    expect(result.summary[0].value).toContain('0.00');
    expect(result.summary[2].value).toContain('0.00');
  });
});
