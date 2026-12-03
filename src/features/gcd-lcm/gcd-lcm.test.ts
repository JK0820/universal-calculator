import { describe, expect, it } from 'vitest';
import { gcd, gcdLcmCalculator, lcm, parseIntegers, primeFactorize } from './index';

describe('因数与倍数', () => {
  it('两个数的 GCD 与 LCM', () => {
    expect(gcd([12, 18])).toBe(6);
    expect(lcm([12, 18])).toBe(36n);
  });

  it('多个数的 GCD 与 LCM', () => {
    expect(gcd([8, 12, 20])).toBe(4);
    expect(lcm([8, 12, 20])).toBe(120n);
  });

  it('质因数分解正确', () => {
    expect(primeFactorize(12)).toBe('2^2 × 3');
    expect(primeFactorize(97)).toBe('97');
    expect(primeFactorize(360)).toBe('2^3 × 3^2 × 5');
  });

  it('解析过滤非法 token 并在不足时报错', () => {
    expect(parseIntegers('12, abc, 18')).toEqual([12, 18]);
    expect(() => parseIntegers('abc')).toThrow('至少 2 个正整数');
    expect(gcdLcmCalculator.id).toBe('gcd-lcm');
  });
});
