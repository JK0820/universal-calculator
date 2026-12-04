import { z } from 'zod';
import { formatNumber, round2 } from '../../core/format';
import type { CalculatorModule, CalculationResult } from '../../core/types';

const schema = z.object({
  a: z.number().min(0.000001).max(1e6),
  b: z.number().min(0.000001).max(1e6),
});
type Input = z.infer<typeof schema>;

export function calculateEllipse(input: Input): CalculationResult {
  const major = Math.max(input.a, input.b);
  const minor = Math.min(input.a, input.b);
  const area = Math.PI * major * minor;
  const c = Math.sqrt(Math.max(0, major * major - minor * minor));
  const eccentricity = c / major;
  const h = ((major - minor) ** 2) / ((major + minor) ** 2);
  const circumference = Math.PI * (major + minor) * (1 + 3 * h / (10 + Math.sqrt(4 - 3 * h)));
  const focusType = major === minor ? '圆（两焦点重合于圆心）' : `焦点在${input.a >= input.b ? '横' : '纵'}轴上`;

  return {
    formula: '面积 S = πab；焦距 c = √|a² − b²|；离心率 e = c ÷ a；周长 ≈ π[3(a+b) − √((3a+b)(a+3b))]（拉马努金）',
    substituted: `a = ${major}，b = ${minor}；S = π×${major}×${minor}，c = √|${major}² − ${minor}²|`,
    steps: [
      { label: '识别长短半轴', expression: `比较 ${input.a} 与 ${input.b}`, result: `a = ${major}，b = ${minor}` },
      { label: '计算面积', expression: `π × ${major} × ${minor}`, result: `${round2(area)}` },
      { label: '计算焦距', expression: `√(${major}² − ${minor}²)`, result: `${round2(c)}` },
      { label: '计算离心率', expression: `${round2(c)} ÷ ${major}`, result: `${Number(eccentricity.toFixed(4))}` },
      { label: '计算周长（近似）', expression: '拉马努金近似公式', result: `${round2(circumference)}` },
    ],
    diagrams: [{
      kind: 'shape',
      title: '椭圆 · 数形结合',
      shape: 'ellipse',
      dims: { a: major, b: minor },
      caption: `面积 ${round2(area)} · 离心率 ${Number(eccentricity.toFixed(4))}`,
    }],
    summary: [
      { label: '面积 S = πab', value: round2(area).toLocaleString('zh-CN'), emphasis: true },
      { label: '周长（近似）', value: round2(circumference).toLocaleString('zh-CN'), hint: '拉马努金公式' },
      { label: '半焦距 c', value: formatNumber(round2(c), 4) },
      { label: '离心率 e = c/a', value: formatNumber(round2(eccentricity), 4), hint: 'e < 1' },
      { label: '长半轴 a', value: String(major) },
      { label: '短半轴 b', value: String(minor) },
      { label: '焦点位置', value: focusType },
    ],
    notes: [
      '标准方程：x²/a² + y²/b² = 1（a ≥ b > 0），c² = a² − b²，e = c/a < 1。',
      '周长用拉马努金近似公式，误差极小；圆时退化为 2πr。',
      'a 与 b 输入时自动按长半轴、短半轴排序。',
    ],
  };
}

export const ellipseCalculator: CalculatorModule<Input> = {
  id: 'ellipse',
  name: '椭圆计算',
  category: 'math',
  description: '椭圆面积、周长、焦距与离心率，兼容圆的特例',
  fields: [
    { key: 'a', label: '半轴 a', type: 'number', min: 0.000001, max: 1e6, step: 'any', help: '与 b 中较大者作为长半轴' },
    { key: 'b', label: '半轴 b', type: 'number', min: 0.000001, max: 1e6, step: 'any' },
  ],
  schema,
  defaults: { a: 10, b: 6 },
  calculate: calculateEllipse,
};
