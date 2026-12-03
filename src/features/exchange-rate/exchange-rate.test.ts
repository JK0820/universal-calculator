import { describe, expect, it } from 'vitest';
import { calculateExchangeRate, referenceRate } from './index';

describe('exchange rate calculator', () => {
  it('converts with custom rate', () => {
    const result = calculateExchangeRate({ amount: 100, from: 'USD', to: 'CNY', rate: 7.2 });
    expect(result.summary[0].value).toContain('720');
  });

  it('computes reverse rate', () => {
    const result = calculateExchangeRate({ amount: 100, from: 'USD', to: 'CNY', rate: 8 });
    expect(result.summary[3].value).toContain('0.125');
  });

  it('reference rate for same currency is 1', () => {
    expect(referenceRate('CNY', 'CNY')).toBe(1);
  });

  it('reference rate converts through CNY', () => {
    expect(referenceRate('USD', 'JPY')).toBeCloseTo(7.25 / 0.048, 6);
  });

  it('marks reference rate in summary', () => {
    const result = calculateExchangeRate({ amount: 1, from: 'USD', to: 'CNY', rate: 7.25 });
    expect(result.summary[2].hint).toBe('参考汇率');
  });
});
