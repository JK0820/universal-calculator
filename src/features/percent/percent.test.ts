import { describe, expect, it } from 'vitest';
import { calculatePercent, percentCalculator } from './index';

describe('百分比计算器', () => {
  it('求百分之几：150 的 20% = 30', () => {
    const r = calculatePercent({ mode: 'of', x: 20, y: 150 });
    expect(r.main).toBe(30);
    expect(r.rest).toBe(120);
  });

  it('求占比：30 是 150 的 20%', () => {
    const r = calculatePercent({ mode: 'isWhat', x: 30, y: 150 });
    expect(r.percent).toBeCloseTo(20, 6);
  });

  it('求增减：100 涨到 125 为 +25%', () => {
    const r = calculatePercent({ mode: 'change', x: 100, y: 125 });
    expect(r.changeRate).toBeCloseTo(25, 6);
  });

  it('下降为负值，分母取绝对值', () => {
    const r = calculatePercent({ mode: 'change', x: 80, y: 60 });
    expect(r.changeRate).toBeCloseTo(-25, 6);
  });

  it('非法输入抛出中文错误', () => {
    expect(() => calculatePercent({ mode: 'isWhat', x: 30, y: 0 })).toThrow('分母不能为 0');
    expect(() => calculatePercent({ mode: 'change', x: 0, y: 10 })).toThrow('原值不能为 0');
    expect(percentCalculator.category).toBe('utility');
  });
});
