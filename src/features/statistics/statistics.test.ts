import { describe, expect, it } from 'vitest';
import { calculateStats, parseNumbers, statisticsCalculator } from './index';

describe('统计计算器', () => {
  it('经典数据组 2,4,4,4,5,5,7,9 的统计量正确', () => {
    const s = calculateStats([2, 4, 4, 4, 5, 5, 7, 9]);
    expect(s.mean).toBe(5);
    expect(s.median).toBe(4.5);
    expect(s.modes).toEqual([4]);
    expect(s.populationVariance).toBe(4);
    expect(s.sampleVariance).toBeCloseTo(4.5714, 3);
    expect(s.sampleStd).toBeCloseTo(2.138, 2);
    expect(s.min).toBe(2);
    expect(s.max).toBe(9);
  });

  it('奇数个数据取中间值为中位数', () => {
    const s = calculateStats([1, 3, 8]);
    expect(s.median).toBe(3);
    expect(s.count).toBe(3);
  });

  it('解析支持中文逗号与空格分隔', () => {
    expect(parseNumbers('2，4 4、5')).toEqual([2, 4, 4, 5]);
  });

  it('少于两个有效数字时抛出中文错误', () => {
    expect(() => parseNumbers('abc, 1')).toThrow('至少 2 个有效数字');
    expect(statisticsCalculator.category).toBe('math');
  });
});
