import { describe, expect, it } from 'vitest';
import { calculateKinship, resolveKinship } from './index';

describe('kinship calculator', () => {
  it('resolves paternal grandfather', () => {
    expect(resolveKinship('爸爸的爸爸')?.term).toBe('爷爷');
  });

  it('resolves maternal uncle', () => {
    expect(resolveKinship('妈妈的哥哥')?.term).toBe('舅舅');
  });

  it('resolves alias input', () => {
    expect(resolveKinship('父亲的父亲')?.term).toBe('爷爷');
    expect(resolveKinship('外祖父')?.term).toBe('外公');
  });

  it('handles alias with comma separator', () => {
    expect(resolveKinship('母亲，母亲')?.term).toBe('外婆');
  });

  it('resolves three-level chain', () => {
    expect(resolveKinship('爸爸的爸爸的爸爸')?.term).toBe('曾祖父');
  });

  it('resolves direct term', () => {
    expect(resolveKinship('舅舅')?.term).toBe('舅舅');
  });

  it('returns summary for calculation', () => {
    const result = calculateKinship({ relation: '爸爸的爸爸' });
    expect(result.summary[0].value).toBe('爷爷');
    expect(result.table?.rows.length).toBeGreaterThan(0);
  });

  it('handles unsupported relation gracefully', () => {
    const result = calculateKinship({ relation: '邻居的猫' });
    expect(result.summary[1].value).toContain('暂不支持');
  });
});
