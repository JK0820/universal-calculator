import { describe, expect, it } from 'vitest';
import { calculateDate } from './index';

describe('日期计算', () => {
  it('计算两个日期的间隔天数', () => {
    const result = calculateDate({ start: '2024-01-01', end: '2024-12-31', daysToAdd: 0 });
    expect(result.diffDays).toBe(365);
  });

  it('闰年 2 月 28 日加一天', () => {
    const result = calculateDate({ start: '2024-02-28', end: '2024-02-29', daysToAdd: 1 });
    expect(result.addedDate).toBe('2024-02-29');
  });

  it('结束日期早于起始日期时结果为负', () => {
    const result = calculateDate({ start: '2025-01-01', end: '2024-01-01', daysToAdd: 0 });
    expect(result.diffDays).toBe(-366);
  });
});
