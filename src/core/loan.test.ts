import { describe, expect, it } from 'vitest';
import { buildLoanPlan } from './loan';

describe('buildLoanPlan', () => {
  it('等额本息：生成正确期数且月供稳定', () => {
    const plan = buildLoanPlan({
      principal: 1000000,
      annualRate: 4.9,
      years: 30,
      method: 'equal-payment',
    });
    expect(plan.rows).toHaveLength(360);
    expect(plan.firstPayment).toBeGreaterThan(5000);
    expect(plan.firstPayment).toBeLessThan(5600);
    expect(plan.rows[0].payment).toBeCloseTo(plan.rows[100].payment, 0);
  });

  it('等额本息：归还本金之和等于贷款本金', () => {
    const plan = buildLoanPlan({
      principal: 500000,
      annualRate: 3.5,
      years: 20,
      method: 'equal-payment',
    });
    const principalSum = plan.rows.reduce((sum, row) => sum + row.principal, 0);
    expect(principalSum).toBeCloseTo(500000, 1);
    expect(plan.rows[plan.rows.length - 1].remaining).toBe(0);
  });

  it('等额本金：月供逐月递减且首月约 6861.11 元', () => {
    const plan = buildLoanPlan({
      principal: 1000000,
      annualRate: 4.9,
      years: 30,
      method: 'equal-principal',
    });
    expect(plan.firstPayment).toBeGreaterThan(plan.lastPayment);
    expect(plan.firstPayment).toBeCloseTo(6861.11, 0);
  });

  it('零利率：无利息，总还款等于本金', () => {
    const plan = buildLoanPlan({
      principal: 120000,
      annualRate: 0,
      years: 10,
      method: 'equal-payment',
    });
    expect(plan.totalInterest).toBe(0);
    expect(plan.totalPayment).toBe(120000);
    expect(plan.rows[plan.rows.length - 1].remaining).toBe(0);
  });

  it('拒绝本金为 0 或利率为负', () => {
    expect(() => buildLoanPlan({
      principal: 0,
      annualRate: 4,
      years: 10,
      method: 'equal-payment',
    })).toThrow();
    expect(() => buildLoanPlan({
      principal: 1000,
      annualRate: -1,
      years: 10,
      method: 'equal-payment',
    })).toThrow();
  });
});
