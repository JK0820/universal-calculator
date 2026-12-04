import { z } from 'zod';
import { formatMoney, round2 } from '../../core/format';
import type { CalculatorModule, CalculationResult } from '../../core/types';

const schema = z.object({
  principal: z.number().min(1).max(1e9),
  rate: z.number().min(0.01).max(15),
  years: z.number().min(0.1).max(50),
  method: z.enum(['single', 'yearly', 'monthly']),
});

type Input = z.infer<typeof schema>;

const METHOD_LABELS: Record<Input['method'], string> = {
  single: '单利',
  yearly: '按年复利',
  monthly: '按月复利',
};

export function balanceAt(input: Input, year: number): number {
  const r = input.rate / 100;
  if (input.method === 'single') return input.principal * (1 + r * year);
  if (input.method === 'yearly') return input.principal * (1 + r) ** year;
  return input.principal * (1 + r / 12) ** (12 * year);
}

export function calculateDeposit(input: Input) {
  const final = balanceAt(input, input.years);
  const interest = final - input.principal;
  return {
    final: round2(final),
    interest: round2(interest),
    avgYearly: round2(interest / input.years),
  };
}

function buildResult(input: Input): CalculationResult {
  const { final, interest, avgYearly } = calculateDeposit(input);
  const step = Math.max(1, Math.ceil(input.years / 12));
  const points: { label: string; value: number }[] = [];
  for (let year = step; year <= input.years + 1e-9; year += step) {
    points.push({ label: `${Math.round(year)}年`, value: round2(balanceAt(input, Math.round(year))) });
  }
  return {
    formula: input.method === 'single'
      ? '单利：本息 = 本金 × (1 + 年利率 × 年限)'
      : input.method === 'yearly'
        ? '年复利：本息 = 本金 × (1 + 年利率)^年限'
        : '月复利：本息 = 本金 × (1 + 年利率÷12)^(年限×12)',
    substituted: input.method === 'single'
      ? `本息 = ${input.principal} × (1 + ${input.rate}% × ${input.years})`
      : input.method === 'yearly'
        ? `本息 = ${input.principal} × (1 + ${input.rate}%)^${input.years}`
        : `本息 = ${input.principal} × (1 + ${input.rate}%÷12)^(${input.years}×12)`,
    steps: [
      { label: '确定计息方式', expression: METHOD_LABELS[input.method], result: `年利率 ${input.rate}% × ${input.years} 年` },
      { label: '计算本息合计', expression: input.method === 'single' ? `${input.principal} × (1 + ${input.rate}% × ${input.years})` : input.method === 'yearly' ? `${input.principal} × (1 + ${input.rate}%)^${input.years}` : `${input.principal} × (1 + ${round2(input.rate / 12)}%)^${input.years * 12}`, result: `${formatMoney(final)} 元` },
      { label: '扣除本金得利息', expression: `${formatMoney(final)} − ${input.principal}`, result: `${formatMoney(interest)} 元` },
    ],
    summary: [
      { label: '到期本息合计', value: `${formatMoney(final)} 元`, hint: `存款 ${formatMoney(input.principal, 0)} 元`, emphasis: true },
      { label: '利息总额', value: `${formatMoney(interest)} 元` },
      { label: '年均利息', value: `${formatMoney(avgYearly)} 元/年` },
      { label: '计息方式', value: METHOD_LABELS[input.method], hint: `年利率 ${input.rate}% × ${input.years} 年` },
    ],
    chart: points.length > 1
      ? { title: '存款余额增长', points, yUnit: '元' }
      : undefined,
    notes: [
      '单利：利息 = 本金 × 年利率 × 年限；复利按年或按月滚存计算。',
      '此处按输入的固定年利率估算，实际存款利率以银行挂牌为准。',
    ],
  };
}

export const depositInterestCalculator: CalculatorModule<Input> = {
  id: 'deposit-interest',
  name: '存款利息计算器',
  category: 'finance',
  description: '按单利或复利估算定期存款到期本息与利息',
  fields: [
    { key: 'principal', label: '存款本金', type: 'number', unit: '元', min: 1, max: 1e9, step: 1000, placeholder: '例如 100000' },
    { key: 'rate', label: '年利率', type: 'number', unit: '%', min: 0.01, max: 15, step: 0.01, placeholder: '例如 2.35' },
    { key: 'years', label: '存期', type: 'number', unit: '年', min: 0.1, max: 50, step: 0.1, placeholder: '例如 3' },
    {
      key: 'method',
      label: '计息方式',
      type: 'select',
      options: [
        { label: '单利（到期一次计息）', value: 'single' },
        { label: '按年复利', value: 'yearly' },
        { label: '按月复利', value: 'monthly' },
      ],
    },
  ],
  schema,
  defaults: { principal: 100000, rate: 2.35, years: 3, method: 'single' },
  calculate: buildResult,
};
