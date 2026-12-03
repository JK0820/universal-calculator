import { describe, expect, it } from 'vitest';
import { calculateSector, sectorCalculator } from './index';

describe('圆与扇形', () => {
  it('半径 5、圆心角 90° 的扇形', () => {
    const s = calculateSector(5, 90);
    expect(s.arc).toBeCloseTo(7.85, 2);
    expect(s.sectorArea).toBeCloseTo(19.63, 2);
    expect(s.chord).toBeCloseTo(7.07, 2);
    expect(s.segmentArea).toBeCloseTo(7.13, 2);
  });

  it('360° 时弧长等于整圆周长', () => {
    const s = calculateSector(5, 360);
    expect(s.arc).toBeCloseTo(s.circleCircumference, 6);
    expect(s.sectorArea).toBeCloseTo(s.circleArea, 6);
    expect(s.chord).toBeCloseTo(0, 6);
  });

  it('扇形面积等于圆面积按角度等比分配', () => {
    const s = calculateSector(3, 60);
    expect(s.sectorArea).toBeCloseTo(s.circleArea / 6, 1);
    expect(sectorCalculator.fields).toHaveLength(2);
  });
});
