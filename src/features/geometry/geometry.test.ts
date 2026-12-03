import { describe, expect, it } from 'vitest';
import { calculateGeometry } from './index';

describe('geometry calculator', () => {
  it('computes rectangle area', () => {
    const result = calculateGeometry({ shape: 'rectangle', a: 8, b: 5, c: 0, h: 0, r: 0 });
    expect(result.summary[0].value).toBe('40');
  });

  it('computes triangle area', () => {
    const result = calculateGeometry({ shape: 'triangle', a: 6, b: 0, c: 0, h: 4, r: 0 });
    expect(result.summary[0].value).toBe('12');
  });

  it('computes cube volume and surface', () => {
    const result = calculateGeometry({ shape: 'cube', a: 3, b: 0, c: 0, h: 0, r: 0 });
    expect(result.summary[0].value).toBe('27');
    expect(result.summary[1].value).toBe('54');
  });

  it('computes circle area with pi', () => {
    const result = calculateGeometry({ shape: 'circle', a: 0, b: 0, c: 0, h: 0, r: 2 });
    expect(result.summary[0].value).toBe('12.57');
  });
});
