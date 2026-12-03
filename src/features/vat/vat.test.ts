import { describe, expect, it } from 'vitest';
import { calculateVat } from './index';

describe('增值税计算器', () => {
  it('含税价拆分：11300 元按 13% 拆出税额', () => {
    const result = calculateVat({ amount: 11300, rate: '13', mode: 'including' });
    expect(result.net).toBe(10000);
    expect(result.tax).toBe(1300);
    expect(result.gross).toBe(11300);
  });

  it('不含税价加税：10000 元按 13% 计税', () => {
    const result = calculateVat({ amount: 10000, rate: '13', mode: 'excluding' });
    expect(result.net).toBe(10000);
    expect(result.tax).toBe(1300);
    expect(result.gross).toBe(11300);
  });

  it('小规模纳税人 3% 税率', () => {
    const result = calculateVat({ amount: 103, rate: '3', mode: 'including' });
    expect(result.net).toBe(100);
    expect(result.tax).toBeCloseTo(3, 6);
  });
});
