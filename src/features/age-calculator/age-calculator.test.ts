import { describe, expect, it } from 'vitest';
import { calculateAge, constellationFor } from './index';

describe('年龄计算器', () => {
  it('1990-08-15 到 2026-12-04 为 36 岁 3 个月 19 天', () => {
    const r = calculateAge('1990-08-15', '2026-12-04');
    expect(`${r.years} ${r.months} ${r.days}`).toBe('36 3 19');
    expect(r.totalDays).toBeGreaterThan(13000);
  });

  it('月末借位正确：1-31 到 3-01 为 1 个月 1 天', () => {
    const r = calculateAge('2024-01-31', '2024-03-01');
    expect(`${r.years} ${r.months} ${r.days}`).toBe('0 1 1');
  });

  it('生日未到时年龄少一岁', () => {
    const r = calculateAge('2000-12-31', '2026-01-01');
    expect(r.years).toBe(25);
    expect(r.daysToBirthday).toBeGreaterThan(300);
  });

  it('星座与生肖推算', () => {
    expect(constellationFor(8, 15)).toBe('狮子座');
    expect(constellationFor(12, 25)).toBe('摩羯座');
    const r = calculateAge('1990-08-15', '2026-12-04');
    expect(r.zodiac).toBe('马');
  });

  it('参考日期早于出生日期时报错', () => {
    expect(() => calculateAge('2020-01-01', '2019-01-01')).toThrow('参考日期需要晚于');
  });
});
