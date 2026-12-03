import { describe, expect, it } from 'vitest';
import { convertBase } from './index';

describe('进制转换', () => {
  it('十六进制转十进制', () => {
    expect(convertBase({ value: 'FF', from: '16', to: '10' }).result).toBe('255');
  });

  it('二进制转十进制', () => {
    expect(convertBase({ value: '1010', from: '2', to: '10' }).result).toBe('10');
  });

  it('非法数字抛出错误', () => {
    expect(() => convertBase({ value: 'ZZ', from: '2', to: '10' })).toThrow();
  });
});
