import { describe, expect, it } from 'vitest';
import { calculatePhysics } from './index';

describe('physics calculator', () => {
  it('computes uniform motion distance', () => {
    const result = calculatePhysics({ formula: 'uniform-motion', a: 10, b: 5, c: 0 });
    expect(result.summary[0].value).toContain('50');
  });

  it('computes newton second law', () => {
    const result = calculatePhysics({ formula: 'newton', a: 5, b: 3, c: 0 });
    expect(result.summary[0].value).toContain('15');
  });

  it('computes gravity with g=9.8', () => {
    const result = calculatePhysics({ formula: 'gravity', a: 10, b: 0, c: 0 });
    expect(result.summary[0].value).toContain('98');
  });

  it('computes ohm law', () => {
    const result = calculatePhysics({ formula: 'ohm', a: 2, b: 10, c: 0 });
    expect(result.summary[0].value).toContain('20');
  });

  it('computes heat', () => {
    const result = calculatePhysics({ formula: 'heat', a: 4200, b: 2, c: 5 });
    expect(result.summary[0].value).toContain('42,000');
  });
});
