import { describe, expect, it } from 'vitest';
import { calculateSequence } from './index';

describe('sequence calculator', () => {
  it('computes arithmetic sequence term and sum', () => {
    const result = calculateSequence({ type: 'arithmetic', a1: 1, step: 2, n: 10 });
    expect(result.summary[0].value).toContain('19');
    expect(result.summary[1].value).toContain('100');
    expect(result.table?.rows).toHaveLength(10);
  });

  it('computes geometric sequence term and sum', () => {
    const result = calculateSequence({ type: 'geometric', a1: 1, step: 2, n: 5 });
    expect(result.summary[0].value).toContain('16');
    expect(result.summary[1].value).toContain('31');
  });

  it('handles geometric sequence with q=1', () => {
    const result = calculateSequence({ type: 'geometric', a1: 3, step: 1, n: 4 });
    expect(result.summary[1].value).toContain('12');
  });

  it('generates running sum column', () => {
    const result = calculateSequence({ type: 'arithmetic', a1: 1, step: 1, n: 3 });
    expect(result.table?.rows[2][2]).toContain('6');
  });
});
