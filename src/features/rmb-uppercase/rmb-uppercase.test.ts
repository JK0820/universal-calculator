import { describe, expect, it } from 'vitest';
import { calculateRmbUppercase, toRmbUppercase } from './index';

describe('RMB uppercase converter', () => {
  it('converts basic amount', () => {
    expect(toRmbUppercase(12345.67)).toBe('壹万贰仟叁佰肆拾伍元陆角柒分');
  });

  it('appends 整 when no jiao or fen', () => {
    expect(toRmbUppercase(100)).toBe('壹佰元整');
  });

  it('handles zero inside integer', () => {
    expect(toRmbUppercase(10001)).toBe('壹万零壹元整');
    expect(toRmbUppercase(1000001)).toBe('壹佰万零壹元整');
  });

  it('handles jiao without fen', () => {
    expect(toRmbUppercase(12.5)).toBe('壹拾贰元伍角');
  });

  it('handles fen without jiao', () => {
    expect(toRmbUppercase(12.05)).toBe('壹拾贰元零伍分');
  });

  it('handles zero amount', () => {
    expect(toRmbUppercase(0)).toBe('零元整');
  });

  it('returns calculation summary', () => {
    const result = calculateRmbUppercase({ amount: 8.88 });
    expect(result.summary[0].value).toBe('捌元捌角捌分');
    expect(result.summary[1].value).toContain('8.88');
  });
});
