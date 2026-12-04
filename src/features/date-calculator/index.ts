import { z } from 'zod';
import { formatMoney } from '../../core/format';
import type { CalculatorModule, CalculationResult } from '../../core/types';

const dateString = z.string().refine(
  (value) => /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(new Date(`${value}T00:00:00Z`).getTime()),
  '请输入 YYYY-MM-DD 格式的日期',
);

const schema = z.object({
  start: dateString,
  end: dateString,
  daysToAdd: z.number().int().min(-36500).max(36500),
});

type Input = z.infer<typeof schema>;

const DAY_MS = 86400000;

function dateValue(value: string): number {
  return new Date(`${value}T00:00:00Z`).getTime();
}

export function calculateDate(input: Input) {
  const diffDays = Math.round((dateValue(input.end) - dateValue(input.start)) / DAY_MS);
  const added = new Date(dateValue(input.start) + input.daysToAdd * DAY_MS);
  return {
    diffDays,
    weeks: diffDays / 7,
    approxMonths: diffDays / 30.44,
    approxYears: diffDays / 365.25,
    addedDate: added.toISOString().slice(0, 10),
  };
}

function buildResult(input: Input): CalculationResult {
  const result = calculateDate(input);
  return {
    formula: '日期间隔 = 结束日期 − 开始日期；日期加减 = 开始日期 ± 天数',
    substituted: `间隔：${input.end} − ${input.start}；加减：${input.start} + ${input.daysToAdd} 天`,
    steps: [
      { label: '计算日期间隔', expression: `${input.end} − ${input.start}`, result: '相差天数' },
      { label: '折算周/月/年', expression: '天数 ÷ 7 / 30 / 365', result: '约数' },
      { label: '日期加减', expression: `${input.start} + ${input.daysToAdd} 天`, result: '目标日期' },
    ],
    summary: [
      { label: '两次日期间隔', value: `${result.diffDays} 天`, emphasis: true },
      { label: '折合周数', value: `${formatMoney(result.weeks, 2)} 周` },
      { label: '约合月数', value: `${formatMoney(result.approxMonths, 1)} 个月` },
      { label: '约合年数', value: `${formatMoney(result.approxYears, 2)} 年` },
      { label: `起始日期 ${input.daysToAdd >= 0 ? '加' : '减'} ${Math.abs(input.daysToAdd)} 天`, value: result.addedDate },
    ],
    notes: [
      '日期按 UTC 计算，避免夏令时与本地时区影响。',
      '月数按 30.44 天、年数按 365.25 天近似折算，仅供估算。',
      '间隔为「结束日期 − 起始日期」，结束日期早于起始日期时结果为负。',
    ],
  };
}

export const dateCalculator: CalculatorModule<Input> = {
  id: 'date-calculator',
  name: '日期计算器',
  category: 'utility',
  description: '计算日期间隔、折算周月年，并支持日期加减天数',
  fields: [
    { key: 'start', label: '起始日期', type: 'text', placeholder: 'YYYY-MM-DD' },
    { key: 'end', label: '结束日期', type: 'text', placeholder: 'YYYY-MM-DD' },
    { key: 'daysToAdd', label: '日期加减天数', type: 'number', unit: '天', min: -36500, max: 36500, step: 1, help: '负数表示往前推' },
  ],
  schema,
  defaults: { start: '2024-01-01', end: '2026-12-31', daysToAdd: 100 },
  calculate: buildResult,
};
