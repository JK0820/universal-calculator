import { describe, expect, it } from 'vitest';
import { calculateDiscount, discountCalculator } from './index';

describe('打折计算器', () => {
  it('折上折叠加：1250 元 8 折 + 满 1000 减 100 到手 900', () => {
    const r = calculateDiscount({ price: 1250, discount: 8, full: 1000, cut: 100 });
    expect(r.discountPrice).toBe(1000);
    expect(r.reductionPrice).toBe(1150);
    expect(r.stackedPrice).toBe(900);
    expect(r.best).toBe(900);
    expect(r.bestLabel).toContain('叠加');
    expect(r.saved).toBe(350);
  });

  it('未达满减门槛时不参与比较', () => {
    const r = calculateDiscount({ price: 500, discount: 9, full: 1000, cut: 100 });
    expect(r.reductionPrice).toBeNull();
    expect(r.stackedPrice).toBeNull();
    expect(r.best).toBe(450);
    expect(r.bestLabel).toBe('直接打折');
  });

  it('直接满减优于打折的场景', () => {
    const r = calculateDiscount({ price: 1000, discount: 9, full: 1000, cut: 200 });
    expect(r.best).toBe(800);
    expect(r.bestLabel).toBe('直接满减');
  });

  it('模块信息完整', () => {
    expect(discountCalculator.defaults).toEqual({ price: 1000, discount: 8, full: 1000, cut: 100 });
  });
});
