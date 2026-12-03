import { z } from 'zod';
import { round2 } from '../../core/format';
import type { CalculatorModule, CalculationResult, FieldDef } from '../../core/types';

const schema = z.object({
  type: z.enum(['sss', 'sas', 'asa']),
  a: z.number().min(0).max(1e6),
  b: z.number().min(0).max(1e6),
  c: z.number().min(0).max(1e6),
  angleA: z.number().min(0).max(179.9),
  angleB: z.number().min(0).max(179.9),
});

type Input = z.infer<typeof schema>;

const DEG = Math.PI / 180;

export interface Triangle {
  a: number;
  b: number;
  c: number;
  angleA: number;
  angleB: number;
  angleC: number;
  area: number;
  perimeter: number;
  kind: string;
}

function classify(angleA: number, angleB: number, angleC: number): string {
  const max = Math.max(angleA, angleB, angleC);
  if (Math.abs(max - 90) < 0.1) return '直角三角形';
  return max > 90 ? '钝角三角形' : '锐角三角形';
}

function fromSides(a: number, b: number, c: number): Triangle {
  if (a <= 0 || b <= 0 || c <= 0) throw new Error('三条边长都需要大于 0');
  if (a + b <= c || a + c <= b || b + c <= a) throw new Error('两边之和需要大于第三边，无法构成三角形');
  const angleA = Math.acos((b * b + c * c - a * a) / (2 * b * c)) / DEG;
  const angleB = Math.acos((a * a + c * c - b * b) / (2 * a * c)) / DEG;
  const angleC = 180 - angleA - angleB;
  const s = (a + b + c) / 2;
  return {
    a: round2(a), b: round2(b), c: round2(c),
    angleA: round2(angleA), angleB: round2(angleB), angleC: round2(angleC),
    area: round2(Math.sqrt(s * (s - a) * (s - b) * (s - c))),
    perimeter: round2(a + b + c),
    kind: classify(angleA, angleB, angleC),
  };
}

function fromSas(b: number, c: number, angleA: number): Triangle {
  if (b <= 0 || c <= 0 || angleA <= 0 || angleA >= 180) throw new Error('夹角需要在 0° 到 180° 之间且边长大于 0');
  const a = Math.sqrt(b * b + c * c - 2 * b * c * Math.cos(angleA * DEG));
  return fromSides(a, b, c);
}

function fromAsa(angleA: number, angleB: number, sideC: number): Triangle {
  if (angleA <= 0 || angleB <= 0 || angleA + angleB >= 180) throw new Error('两个已知角之和需要小于 180°');
  if (sideC <= 0) throw new Error('已知边长需要大于 0');
  const angleC = 180 - angleA - angleB;
  const a = (sideC * Math.sin(angleA * DEG)) / Math.sin(angleC * DEG);
  const b = (sideC * Math.sin(angleB * DEG)) / Math.sin(angleC * DEG);
  return fromSides(a, b, sideC);
}

export function solveTriangle(input: Input): Triangle {
  if (input.type === 'sss') return fromSides(input.a, input.b, input.c);
  if (input.type === 'sas') return fromSas(input.b, input.c, input.angleA);
  return fromAsa(input.angleA, input.angleB, input.c);
}

const resolveFields = (values: Record<string, unknown>): FieldDef[] => {
  const type = String(values.type ?? 'sss');
  if (type === 'sss') {
    return [
      { key: 'type', label: '已知条件', type: 'select', options: [
        { label: '三边 SSS', value: 'sss' }, { label: '两边夹角 SAS', value: 'sas' }, { label: '两角一边 ASA', value: 'asa' },
      ] },
      { key: 'a', label: '边 a', type: 'number', min: 0.0001, max: 1e6, step: 'any', help: 'a 为 A 角的对边' },
      { key: 'b', label: '边 b', type: 'number', min: 0.0001, max: 1e6, step: 'any' },
      { key: 'c', label: '边 c', type: 'number', min: 0.0001, max: 1e6, step: 'any' },
    ];
  }
  if (type === 'sas') {
    return [
      { key: 'type', label: '已知条件', type: 'select', options: [
        { label: '三边 SSS', value: 'sss' }, { label: '两边夹角 SAS', value: 'sas' }, { label: '两角一边 ASA', value: 'asa' },
      ] },
      { key: 'b', label: '边 b', type: 'number', min: 0.0001, max: 1e6, step: 'any' },
      { key: 'c', label: '边 c', type: 'number', min: 0.0001, max: 1e6, step: 'any' },
      { key: 'angleA', label: '夹角 A', type: 'number', unit: '°', min: 0.1, max: 179.9, step: 0.1, help: 'A 为边 b、c 的夹角' },
    ];
  }
  return [
    { key: 'type', label: '已知条件', type: 'select', options: [
      { label: '三边 SSS', value: 'sss' }, { label: '两边夹角 SAS', value: 'sas' }, { label: '两角一边 ASA', value: 'asa' },
    ] },
    { key: 'angleA', label: '角 A', type: 'number', unit: '°', min: 0.1, max: 179.9, step: 0.1 },
    { key: 'angleB', label: '角 B', type: 'number', unit: '°', min: 0.1, max: 179.9, step: 0.1 },
    { key: 'c', label: '边 c（A、B 之间）', type: 'number', min: 0.0001, max: 1e6, step: 'any', help: 'c 为角 C 的对边' },
  ];
};

function buildResult(input: Input): CalculationResult {
  const t = solveTriangle(input);
  return {
    summary: [
      { label: '三边 a / b / c', value: `${t.a} / ${t.b} / ${t.c}`, emphasis: true },
      { label: '三角 A / B / C', value: `${t.angleA}° / ${t.angleB}° / ${t.angleC}°` },
      { label: '面积', value: String(t.area), hint: input.type === 'sss' ? '海伦公式' : '½·ab·sinC' },
      { label: '周长', value: String(t.perimeter) },
      { label: '三角形类型', value: t.kind },
    ],
    notes: [
      '正弦定理 a/sinA = b/sinB = c/sinC；余弦定理 a² = b² + c² − 2bc·cosA。',
      '角度与边长按小数展示，保留 2 位；建议作图核对已知条件的位置。',
    ],
  };
}

export const triangleSolverCalculator: CalculatorModule<Input> = {
  id: 'triangle-solver',
  name: '解三角形',
  category: 'math',
  description: '正弦定理与余弦定理解三角形：边、角、面积一步求全',
  fields: resolveFields,
  schema,
  defaults: { type: 'sss', a: 3, b: 4, c: 5, angleA: 60, angleB: 60 },
  calculate: buildResult,
};
