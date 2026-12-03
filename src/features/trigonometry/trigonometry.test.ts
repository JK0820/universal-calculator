import { describe, expect, it } from 'vitest';
import { calculateTrigonometry } from './index';

describe('trigonometry calculator', () => {
  it('computes sin/cos at 45 degrees', () => {
    const result = calculateTrigonometry({ unit: 'degree', angle: 45 });
    expect(result.summary[0].value).toBe('0.71');
    expect(result.summary[1].value).toBe('0.71');
  });

  it('computes tan at 30 degrees', () => {
    const result = calculateTrigonometry({ unit: 'degree', angle: 30 });
    expect(result.summary[2].value).toBe('0.58');
  });

  it('marks undefined tan at 90 degrees', () => {
    const result = calculateTrigonometry({ unit: 'degree', angle: 90 });
    expect(result.summary[2].value).toBe('无定义');
  });

  it('accepts radian input', () => {
    const result = calculateTrigonometry({ unit: 'radian', angle: Math.PI / 2 });
    expect(result.summary[0].value).toBe('1');
  });
});
