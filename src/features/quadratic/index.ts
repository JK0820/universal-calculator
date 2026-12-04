import { z } from 'zod';
import { round2 } from '../../core/format';
import type { CalculatorModule, CalculationResult } from '../../core/types';

const schema = z.object({
  a: z.number().min(-1e9).max(1e9),
  b: z.number().min(-1e9).max(1e9),
  c: z.number().min(-1e9).max(1e9),
});

type Input = z.infer<typeof schema>;

export function solveQuadratic(input: Input) {
  const { a, b, c } = input;
  if (a === 0) {
    if (b === 0) {
      return { type: 'constant' as const, discriminant: 0, roots: [] as string[] };
    }
    return { type: 'linear' as const, discriminant: 0, roots: [`x = ${round2(-c / b)}`] };
  }

  const discriminant = b * b - 4 * a * c;
  if (discriminant > 0) {
    const root1 = (-b + Math.sqrt(discriminant)) / (2 * a);
    const root2 = (-b - Math.sqrt(discriminant)) / (2 * a);
    return { type: 'two-real' as const, discriminant, roots: [`x₁ = ${round2(root1)}`, `x₂ = ${round2(root2)}`] };
  }
  if (discriminant === 0) {
    return { type: 'one-real' as const, discriminant, roots: [`x = ${round2(-b / (2 * a))}`] };
  }

  const real = -b / (2 * a);
  const imaginary = Math.sqrt(-discriminant) / (2 * Math.abs(a));
  return {
    type: 'complex' as const,
    discriminant,
    roots: [
      `x₁ = ${round2(real)} + ${round2(imaginary)}i`,
      `x₂ = ${round2(real)} − ${round2(imaginary)}i`,
    ],
  };
}

function buildResult(input: Input): CalculationResult {
  const solution = solveQuadratic(input);
  const equation = `${input.a}x² + (${input.b})x + (${input.c}) = 0`;
  const labels: Record<string, string> = {
    constant: '常数方程（无需求解）',
    linear: '退化为一元一次方程',
    'two-real': '两个不相等的实数根',
    'one-real': '两个相等的实数根',
    complex: '一对共轭复根',
  };

  return {
    formula: 'ax² + bx + c = 0，求根公式 x = (−b ± √(b² − 4ac)) ÷ (2a)，判别式 Δ = b² − 4ac',
    substituted: `${input.a}x² + ${input.b}x + ${input.c} = 0；Δ = ${input.b}² − 4×${input.a}×${input.c}`,
    steps: [
      { label: '计算判别式', expression: `Δ = ${input.b}² − 4×${input.a}×${input.c}`, result: `Δ = ${round2(solution.discriminant)}` },
      { label: '分析根的情况', expression: '根据 Δ 的符号判断', result: labels[solution.type] },
      ...solution.roots.map((root, index) => ({
        label: `求第 ${index + 1} 个根`,
        expression: `x = (−(${input.b}) ${index === 0 ? '+' : '−'} √Δ) ÷ (2×${input.a})`,
        result: typeof root === 'number' ? `x = ${round2(root)}` : `x = ${root}`,
      })),
    ],
    summary: [
      { label: '方程', value: equation, emphasis: true },
      { label: '判别式 Δ', value: String(round2(solution.discriminant)) },
      { label: '根的情况', value: labels[solution.type] },
      ...solution.roots.map((root, index) => ({
        label: index === 0 ? '根 1' : '根 2',
        value: root,
      })),
    ],
    notes: [
      '判别式 Δ = b² − 4ac；Δ > 0 有两个实根，Δ = 0 有一个重根，Δ < 0 有一对共轭复根。',
      '当 a = 0 时退化为一元一次方程 bx + c = 0。',
      '结果保留两位小数，精确根请使用符号计算工具。',
    ],
  };
}

export const quadraticCalculator: CalculatorModule<Input> = {
  id: 'quadratic',
  name: '一元二次方程',
  category: 'math',
  description: '求解 ax² + bx + c = 0，支持实根与复根',
  fields: [
    { key: 'a', label: '系数 a', type: 'number', min: -1e9, max: 1e9, step: 1, help: 'a = 0 时按一元一次方程求解' },
    { key: 'b', label: '系数 b', type: 'number', min: -1e9, max: 1e9, step: 1 },
    { key: 'c', label: '系数 c', type: 'number', min: -1e9, max: 1e9, step: 1 },
  ],
  schema,
  defaults: { a: 1, b: -5, c: 6 },
  calculate: buildResult,
};
