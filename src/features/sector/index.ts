import { z } from 'zod';
import { round2 } from '../../core/format';
import type { CalculatorModule, CalculationResult } from '../../core/types';

const schema = z.object({
  radius: z.number().min(0.0001).max(1e6),
  angle: z.number().min(0.1).max(360),
});

type Input = z.infer<typeof schema>;

export function calculateSector(radius: number, angle: number) {
  const rad = (angle * Math.PI) / 180;
  const arc = radius * rad;
  const chord = 2 * radius * Math.sin(rad / 2);
  const sectorArea = 0.5 * radius * radius * rad;
  const segmentArea = 0.5 * radius * radius * (rad - Math.sin(rad));
  return {
    arc: round2(arc),
    chord: round2(chord),
    sectorArea: round2(sectorArea),
    segmentArea: round2(segmentArea),
    circleCircumference: round2(2 * Math.PI * radius),
    circleArea: round2(Math.PI * radius * radius),
  };
}

function buildResult(input: Input): CalculationResult {
  const s = calculateSector(input.radius, input.angle);
  return {
    summary: [
      { label: '弧长', value: String(s.arc), hint: `圆心角 ${input.angle}°`, emphasis: true },
      { label: '扇形面积', value: String(s.sectorArea), hint: 'S = ½·r²·θ（θ 为弧度）' },
      { label: '弦长', value: String(s.chord) },
      { label: '弓形面积', value: String(s.segmentArea), hint: '扇形减去对应三角形' },
      { label: '整圆周长 / 面积', value: `${s.circleCircumference} / ${s.circleArea}` },
    ],
    notes: [
      '弧度制换算：θ(rad) = 角度 × π ÷ 180；360° 时弧长即为整圆周长。',
      '扇形面积也等于 (角度 ÷ 360) × 圆面积，两种算法结果一致。',
    ],
  };
}

export const sectorCalculator: CalculatorModule<Input> = {
  id: 'sector',
  name: '圆与扇形',
  category: 'math',
  description: '弧长、弦长、扇形与弓形面积，整圆周长面积参考',
  fields: [
    { key: 'radius', label: '半径', type: 'number', unit: '长度单位', min: 0.0001, max: 1e6, step: 'any' },
    { key: 'angle', label: '圆心角', type: 'number', unit: '°', min: 0.1, max: 360, step: 0.1 },
  ],
  schema,
  defaults: { radius: 5, angle: 90 },
  calculate: buildResult,
};
