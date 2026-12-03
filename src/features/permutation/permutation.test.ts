import { describe, expect, it } from 'vitest';
import { bigFactorial, combination, permutation, permutationCalculator } from './index';

describe('排列组合', () => {
  it('基础排列组合值正确', () => {
    expect(permutation(5, 2)).toBe(20n);
    expect(combination(5, 2)).toBe(10n);
    expect(combination(10, 3)).toBe(120n);
    expect(bigFactorial(5)).toBe(120n);
  });

  it('C(n,r) × r! = P(n,r)', () => {
    const c = combination(10, 4);
    expect(c * bigFactorial(4)).toBe(permutation(10, 4));
  });

  it('大数保持精确：C(50,25)', () => {
    expect(combination(50, 25)).toBe(126410606437752n);
  });

  it('r 大于 n 时抛出错误', () => {
    expect(() => permutation(3, 5)).toThrow('r 不能大于 n');
    expect(permutationCalculator.defaults).toEqual({ n: 10, r: 3 });
  });
});
