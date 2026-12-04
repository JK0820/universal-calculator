import { z } from 'zod';
import { formatNumber, round2 } from '../../core/format';
import type { CalculatorModule, CalculationResult } from '../../core/types';

const schema = z.object({
  type: z.enum(['arithmetic', 'geometric']),
  a1: z.number().min(-1e9).max(1e9),
  step: z.number().min(-1e9).max(1e9),
  n: z.number().int().min(1).max(200),
});
type Input = z.infer<typeof schema>;

export function calculateSequence(input: Input): CalculationResult {
  const { a1, step, n } = input;
  const isArithmetic = input.type === 'arithmetic';
  const an = isArithmetic ? a1 + (n - 1) * step : a1 * step ** (n - 1);
  const sum = isArithmetic
    ? n * (a1 + an) / 2
    : (step === 1 ? n * a1 : a1 * (1 - step ** n) / (1 - step));

  const rows: (string | number)[][] = [];
  let running = 0;
  for (let i = 1; i <= n; i += 1) {
    const term = isArithmetic ? a1 + (i - 1) * step : a1 * step ** (i - 1);
    running += term;
    rows.push([i, formatNumber(round2(term), 4), formatNumber(round2(running), 4)]);
  }

  const formula = isArithmetic
    ? `aₙ = a₁ + (n−1)d，Sₙ = n(a₁+aₙ)/2 = n·a₁ + n(n−1)d/2`
    : (step === 1 ? 'aₙ = a₁，Sₙ = n·a₁' : 'aₙ = a₁·qⁿ⁻¹，Sₙ = a₁(1−qⁿ)/(1−q)');

  return {
    formula: isArithmetic
      ? '等差数列：通项 an = a1 + (n−1)d；前 n 项和 Sn = n(a1 + an) ÷ 2'
      : '等比数列：通项 an = a1 × q^(n−1)；前 n 项和 Sn = a1(1 − q^n) ÷ (1 − q)（q≠1）',
    substituted: isArithmetic
      ? `a1 = ${input.a1}，d = ${input.step}，n = ${input.n}`
      : `a1 = ${input.a1}，q = ${input.step}，n = ${input.n}`,
    steps: [
      { label: '确定数列类型', expression: isArithmetic ? '等差数列' : '等比数列', result: isArithmetic ? `公差 d = ${input.step}` : `公比 q = ${input.step}` },
      { label: '计算通项 an', expression: isArithmetic ? `${input.a1} + (${input.n}−1)×${input.step}` : `${input.a1} × ${input.step}^(${input.n}−1)`, result: `${round2(an)}` },
      { label: '计算前 n 项和 Sn', expression: isArithmetic ? `${input.n}×(${input.a1} + ${round2(an)}) ÷ 2` : `${input.a1}×(1 − ${input.step}^${input.n}) ÷ (1 − ${input.step})`, result: `${round2(sum)}` },
    ],
    summary: [
      { label: isArithmetic ? '第 n 项 aₙ' : '第 n 项 aₙ', value: formatNumber(round2(an), 6), emphasis: true },
      { label: '前 n 项和 Sₙ', value: formatNumber(round2(sum), 6) },
      { label: isArithmetic ? '公差 d' : '公比 q', value: String(step) },
      { label: '项数 n', value: String(n) },
      { label: '数列类型', value: isArithmetic ? '等差数列' : '等比数列' },
    ],
    table: {
      title: `前 ${n} 项明细（${isArithmetic ? '等差' : '等比'}）`,
      columns: ['项数 n', '第 n 项 aₙ', '前 n 项和 Sₙ'],
      rows,
    },
    notes: [
      formula,
      isArithmetic ? '人教版高中数学必修：等差数列通项与求和公式。' : '等比数列求和公式在 q = 1 时退化为 Sₙ = n·a₁。',
      'n > 50 时表格较长，可在结果卡片中滚动查看。',
    ],
  };
}

export const sequenceCalculator: CalculatorModule<Input> = {
  id: 'sequence',
  name: '等差与等比数列',
  category: 'math',
  description: '求通项、前 n 项和与逐项明细，支持等差/等比数列',
  fields: [
    { key: 'type', label: '数列类型', type: 'select', options: [{ label: '等差数列', value: 'arithmetic' }, { label: '等比数列', value: 'geometric' }] },
    { key: 'a1', label: '首项 a₁', type: 'number', step: 'any' },
    { key: 'step', label: '公差 d / 公比 q', type: 'number', step: 'any' },
    { key: 'n', label: '项数 n', type: 'number', min: 1, max: 200, step: 1, help: '1 ~ 200 的整数' },
  ],
  schema,
  defaults: { type: 'arithmetic', a1: 1, step: 2, n: 10 },
  calculate: calculateSequence,
};
