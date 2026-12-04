import { z } from 'zod';
import { formatMoney, formatPercent, round2 } from '../../core/format';
import type { CalculatorModule, CalculationResult } from '../../core/types';

const schema = z.object({
  initial: z.number().min(0).max(1e12),
  monthly: z.number().min(0).max(1e9),
  years: z.number().int().min(1).max(60),
  annualRate: z.number().min(-50).max(100),
});

type Input = z.infer<typeof schema>;

export function calculateCompound(input: Input) {
  const monthlyRate = input.annualRate / 100 / 12;
  let balance = input.initial;
  const rows: { year: number; contributed: number; interest: number; total: number }[] = [];

  for (let year = 1; year <= input.years; year += 1) {
    for (let month = 0; month < 12; month += 1) {
      balance = balance * (1 + monthlyRate) + input.monthly;
    }
    const contributed = input.initial + input.monthly * 12 * year;
    rows.push({
      year,
      contributed: round2(contributed),
      interest: round2(balance - contributed),
      total: round2(balance),
    });
  }

  const totalContributed = input.initial + input.monthly * input.years * 12;
  return {
    finalValue: round2(balance),
    totalContributed,
    profit: round2(balance - totalContributed),
    rows,
  };
}

function buildResult(input: Input): CalculationResult {
  const result = calculateCompound(input);
  const months = input.years * 12;
  const monthlyRate = input.annualRate / 100 / 12;
  return {
    formula: '复利终值 FV = P×(1+r)^n + PMT×[((1+r)^n − 1) ÷ r]　（r=月利率，n=月数）',
    substituted: `FV = ${input.initial}×(1+${round2(monthlyRate * 100)}%)^${months} + ${input.monthly}×[((1+${round2(monthlyRate * 100)}%)^${months} − 1) ÷ ${round2(monthlyRate * 100)}%]`,
    steps: [
      { label: '换算月利率', expression: `月利率 r = ${input.annualRate}% ÷ 12`, result: `${round2(monthlyRate * 100)}%` },
      { label: '计算期数', expression: `期数 n = ${input.years} 年 × 12`, result: `${months} 期` },
      { label: '本金复利部分', expression: `${input.initial}×(1+${round2(monthlyRate * 100)}%)^${months}`, result: formatMoney(round2(input.initial * Math.pow(1 + monthlyRate, months))) },
      { label: '定投复利部分', expression: `${input.monthly}×[((1+${round2(monthlyRate * 100)}%)^${months} − 1) ÷ ${round2(monthlyRate * 100)}%]`, result: formatMoney(round2(result.finalValue - input.initial * Math.pow(1 + monthlyRate, months))) },
      { label: '合计期末资产', expression: '两部分相加', result: `${formatMoney(result.finalValue)} 元` },
    ],
    summary: [
      { label: '期末总资产', value: `${formatMoney(result.finalValue)} 元`, emphasis: true },
      { label: '累计投入', value: `${formatMoney(result.totalContributed)} 元` },
      { label: '累计收益', value: `${formatMoney(result.profit)} 元` },
      { label: '总收益率', value: formatPercent(result.totalContributed > 0 ? (result.profit / result.totalContributed) * 100 : 0) },
      { label: '初始本金', value: `${formatMoney(input.initial)} 元` },
      { label: '每月定投', value: `${formatMoney(input.monthly)} 元` },
    ],
    table: {
      title: '年度资产明细',
      columns: ['年份', '累计投入（元）', '累计收益（元）', '总资产（元）'],
      rows: result.rows.map((row) => [
        `第 ${row.year} 年`,
        formatMoney(row.contributed),
        formatMoney(row.interest),
        formatMoney(row.total),
      ]),
    },
    chart: {
      title: '总资产增长（元）',
      points: result.rows.map((row) => ({ label: `第${row.year}年`, value: row.total })),
      yUnit: '元',
    },
    notes: [
      '按月末定投、月复利计算；年化收益率换算为月利率（年利率 ÷ 12）。',
      '定投金额按名义值固定，未考虑收入增长、税费与申赎费用。',
      '收益率为正不代表未来收益，投资有风险。',
    ],
  };
}

export const compoundCalculator: CalculatorModule<Input> = {
  id: 'compound',
  name: '复利定投计算器',
  category: 'finance',
  description: '初始本金 + 每月定投，按月复利测算资产增长与年度明细',
  fields: [
    { key: 'initial', label: '初始本金', type: 'number', unit: '元', min: 0, max: 1e12, step: 1000 },
    { key: 'monthly', label: '每月定投', type: 'number', unit: '元', min: 0, max: 1e9, step: 100 },
    { key: 'years', label: '投资年限', type: 'number', unit: '年', min: 1, max: 60, step: 1 },
    { key: 'annualRate', label: '预期年化收益率', type: 'number', unit: '%', min: -50, max: 100, step: 0.1 },
  ],
  schema,
  defaults: { initial: 100000, monthly: 3000, years: 20, annualRate: 6 },
  calculate: buildResult,
};
