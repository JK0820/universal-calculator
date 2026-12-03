import { describe, expect, it } from 'vitest';
import { calculateEllipse } from './index';

describe('ellipse calculator', () => {
  it('computes ellipse area', () => {
    const result = calculateEllipse({ a: 10, b: 6 });
    expect(result.summary[0].value).toBe('188.5');
  });

  it('computes focus distance', () => {
    const result = calculateEllipse({ a: 5, b: 3 });
    expect(result.summary[2].value).toContain('4');
    expect(result.summary[3].value).toContain('0.8');
  });

  it('handles circle case', () => {
    const result = calculateEllipse({ a: 2, b: 2 });
    expect(result.summary[3].value).toContain('0');
    expect(result.summary[6].value).toContain('圆');
  });

  it('sorts a and b automatically', () => {
    const result = calculateEllipse({ a: 3, b: 5 });
    expect(result.summary[4].value).toBe('5');
    expect(result.summary[5].value).toBe('3');
  });
});
