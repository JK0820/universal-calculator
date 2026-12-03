import { describe, expect, it } from 'vitest';
import { calculateTdee, tdeeCalculator } from './index';

describe('每日热量需求', () => {
  it('Mifflin-St Jeor 男性 30 岁 170cm 65kg BMR = 1567.5', () => {
    const r = calculateTdee({ gender: 'male', age: 30, height: 170, weight: 65, activity: '1.55', goal: 'keep' });
    expect(r.bmr).toBeCloseTo(1567.5, 1);
    expect(r.tdee).toBeCloseTo(1567.5 * 1.55, 1);
    expect(r.target).toBeCloseTo(r.tdee, 1);
  });

  it('减脂目标按 80% 输出', () => {
    const r = calculateTdee({ gender: 'male', age: 30, height: 170, weight: 65, activity: '1.55', goal: 'cut' });
    expect(r.target).toBeCloseTo(r.tdee * 0.8, 1);
  });

  it('女性 BMR 比同参数男性低 166 千卡', () => {
    const male = calculateTdee({ gender: 'male', age: 30, height: 170, weight: 65, activity: '1.55', goal: 'keep' });
    const female = calculateTdee({ gender: 'female', age: 30, height: 170, weight: 65, activity: '1.55', goal: 'keep' });
    expect(male.bmr - female.bmr).toBeCloseTo(166, 1);
  });

  it('模块字段与默认值完整', () => {
    expect(tdeeCalculator.fields).toHaveLength(6);
    expect(tdeeCalculator.defaults.goal).toBe('keep');
  });
});
