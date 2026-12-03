import { describe, expect, it } from 'vitest';
import { solveTriangle, triangleSolverCalculator } from './index';

const base = { a: 0, b: 0, c: 0, angleA: 0, angleB: 0 };

describe('解三角形', () => {
  it('SSS：3-4-5 直角三角形', () => {
    const t = solveTriangle({ ...base, type: 'sss', a: 3, b: 4, c: 5 });
    expect(t.area).toBe(6);
    expect(t.angleC).toBe(90);
    expect(t.kind).toBe('直角三角形');
    expect(t.perimeter).toBe(12);
  });

  it('SAS：两边夹角 60°，用余弦定理求第三边', () => {
    const t = solveTriangle({ ...base, type: 'sas', b: 5, c: 6, angleA: 60 });
    expect(t.a).toBeCloseTo(Math.sqrt(31), 1);
    expect(t.area).toBeCloseTo(12.99, 1);
  });

  it('ASA：两角一边用正弦定理', () => {
    const t = solveTriangle({ ...base, type: 'asa', angleA: 45, angleB: 45, c: 10 });
    expect(t.angleC).toBe(90);
    expect(t.a).toBeCloseTo(7.07, 1);
    expect(t.b).toBeCloseTo(7.07, 1);
    expect(t.area).toBeCloseTo(25, 0);
  });

  it('不满足三角形不等式时报错', () => {
    expect(() => solveTriangle({ ...base, type: 'sss', a: 1, b: 2, c: 10 })).toThrow('两边之和');
    expect(triangleSolverCalculator.category).toBe('math');
  });
});
