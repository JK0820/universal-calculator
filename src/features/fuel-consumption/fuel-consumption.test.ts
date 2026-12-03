import { describe, expect, it } from 'vitest';
import { calculateFuel, fuelConsumptionCalculator } from './index';

describe('油耗计算器', () => {
  it('400 公里 32 升油耗为 8L/100km', () => {
    const r = calculateFuel({ distance: 400, fuelUsed: 32, price: 7.8 });
    expect(r.per100).toBe(8);
    expect(r.totalCost).toBeCloseTo(249.6, 1);
    expect(r.costPerKm).toBeCloseTo(0.62, 2);
    expect(r.costPer100).toBeCloseTo(62.4, 1);
    expect(r.level).toBe('正常');
  });

  it('低油耗判定', () => {
    const r = calculateFuel({ distance: 500, fuelUsed: 25, price: 7.8 });
    expect(r.per100).toBe(5);
    expect(r.level).toBe('省油');
  });

  it('高油耗判定', () => {
    const r = calculateFuel({ distance: 200, fuelUsed: 30, price: 7.8 });
    expect(r.per100).toBe(15);
    expect(r.level).toBe('油耗高');
  });

  it('模块信息完整', () => {
    expect(fuelConsumptionCalculator.id).toBe('fuel-consumption');
    expect(fuelConsumptionCalculator.category).toBe('daily');
    expect(fuelConsumptionCalculator.fields).toHaveLength(3);
  });
});
