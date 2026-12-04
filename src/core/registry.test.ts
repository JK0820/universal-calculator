import { describe, expect, it } from 'vitest';
import { registerAllCalculators } from '../features';
import { listCalculators } from './registry';

describe('计算器注册中心', () => {
  it('注册全部 36 个计算器且无重复 id', () => {
    registerAllCalculators();
    const calculators = listCalculators();
    expect(calculators).toHaveLength(43);
    expect(new Set(calculators.map((item) => item.id)).size).toBe(43);
  });

  it('按类目筛选返回正确结果', () => {
    registerAllCalculators();
    const finance = listCalculators('finance');
    const math = listCalculators('math');
    expect(finance.length).toBeGreaterThanOrEqual(9);
    expect(math.map((item) => item.id)).toContain('quadratic');
  });
});
