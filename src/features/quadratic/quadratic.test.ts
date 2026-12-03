import { describe, expect, it } from 'vitest';
import { solveQuadratic } from './index';

describe('一元二次方程求解', () => {
  it('两个不相等的实数根', () => {
    const result = solveQuadratic({ a: 1, b: -5, c: 6 });
    expect(result.discriminant).toBe(1);
    expect(result.roots).toEqual(['x₁ = 3', 'x₂ = 2']);
  });

  it('判别式小于 0 时返回共轭复根', () => {
    const result = solveQuadratic({ a: 1, b: 0, c: 1 });
    expect(result.type).toBe('complex');
    expect(result.roots[0]).toContain('i');
  });

  it('a 为 0 时退化为一元一次方程', () => {
    const result = solveQuadratic({ a: 0, b: 2, c: 4 });
    expect(result.type).toBe('linear');
    expect(result.roots[0]).toBe('x = -2');
  });
});
