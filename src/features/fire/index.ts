import { z } from 'zod';
import { formatMoney, round2 } from '../../core/format';
import type { CalculatorModule, CalculationResult } from '../../core/types';

const schema = z.object({
  monthlyExpense: z.number().min(0).max(1e7),
  currentAge: z.number().int().min(18).max(100),
  currentAssets: z.number().min(0).max(1e12),
  annualSavings: z.number().min(0).max(1e9),
  annualReturn: z.number().min(-50).max(50),
  inflation: z.number().min(0).max(30),
  withdrawalRate: z.number().min(0.5).max(20),
});

type Input = z.infer<typeof schema>;

interface FireRow {
  year: number;
  age: number;
  assets: number;
  target: number;
}

export function calculateFire(input: Input) {
  const targetToday = (input.monthlyExpense * 12) / (input.withdrawalRate / 100);
  const rows: FireRow[] = [];
  let assets = input.currentAssets;
  let achievedYear: number | null = null;

  for (let year = 1; year <= 60; year += 1) {
    assets = assets * (1 + input.annualReturn / 100) + input.annualSavings;
    const target = targetToday * Math.pow(1 + input.inflation / 100, year);
    rows.push({ year, age: input.currentAge + year, assets: round2(assets), target: round2(target) });
    if (achievedYear === null && assets >= target) achievedYear = year;
  }

  return {
    targetToday: round2(targetToday),
    achievedYear,
    rows,
    finalAssets: round2(assets),
  };
}

function buildResult(input: Input): CalculationResult {
  const result = calculateFire(input);
  const achieved = result.achievedYear !== null;
  const achievedRow = achieved ? result.rows[result.achievedYear! - 1] : null;
  const gap = round2(result.targetToday - input.currentAssets);

  return {
    formula: `FIRE 目标资产 = 年支出 ÷ 提取率（默认 4% 法则即 ×25）`,
    substituted: `年支出 = ${input.monthlyExpense}×12 = ${input.monthlyExpense * 12}；目标 = 年支出 ÷ ${input.withdrawalRate}%`,
    steps: [
      { label: '计算年支出', expression: `${input.monthlyExpense} × 12`, result: `${formatMoney(input.monthlyExpense * 12)} 元/年` },
      { label: '按提取率法则计算目标', expression: `${input.monthlyExpense * 12} ÷ ${input.withdrawalRate}%`, result: `${formatMoney(result.targetToday)} 元` },
      { label: '预计达成时间', expression: `按年结余 ${formatMoney(input.annualSavings)} 与收益率 ${input.annualReturn}% 测算`, result: result.achievedYear !== null ? `第 ${result.achievedYear} 年达成` : '按当前进度暂无法达成' },
    ],
    summary: [
      {
        label: 'FIRE 目标资产（当前购买力）',
        value: `${formatMoney(result.targetToday)} 元`,
        emphasis: true,
      },
      {
        label: '预计达成年龄',
        value: achieved ? `${achievedRow!.age} 岁` : '60 年内未达成',
        hint: achieved ? `第 ${result.achievedYear} 年` : '可提高储蓄率或降低支出',
      },
      { label: '当前资产缺口', value: gap > 0 ? `${formatMoney(gap)} 元` : '已达成' },
      { label: '安全提取率', value: `${input.withdrawalRate}%` },
      { label: '当前年支出', value: `${formatMoney(input.monthlyExpense * 12)} 元` },
      { label: '每年可储蓄', value: `${formatMoney(input.annualSavings)} 元` },
    ],
    table: {
      title: '资产与目标推进（前 30 年）',
      columns: ['年份', '年龄', '资产（元）', '目标（元）', '差额（元）'],
      rows: result.rows.slice(0, 30).map((row) => [
        `第 ${row.year} 年`,
        row.age,
        formatMoney(row.assets),
        formatMoney(row.target),
        formatMoney(round2(row.assets - row.target)),
      ]),
    },
    chart: {
      title: '资产增长（元）',
      points: result.rows.slice(0, 30).map((row) => ({ label: `${row.age}岁`, value: row.assets })),
      yUnit: '元',
    },
    notes: [
      'FIRE 目标 = 年支出 ÷ 安全提取率；默认 4% 法则，可按风险偏好调整。',
      '目标资产随通胀逐年增长；每年储蓄按名义固定值投入，未考虑收入增长。',
      '投资收益按固定年化复利模拟，未考虑市场波动、税费与医疗等大额支出。',
      '结果为规划参考，不构成投资建议。',
    ],
  };
}

export const fireCalculator: CalculatorModule<Input> = {
  id: 'fire',
  name: 'FIRE 退休规划',
  category: 'finance',
  description: '按安全提取率测算财务自由目标资产与达成年龄',
  fields: [
    { key: 'monthlyExpense', label: '当前月支出', type: 'number', unit: '元', min: 0, max: 1e7, step: 100 },
    { key: 'currentAge', label: '当前年龄', type: 'number', unit: '岁', min: 18, max: 100, step: 1 },
    { key: 'currentAssets', label: '当前可投资资产', type: 'number', unit: '元', min: 0, max: 1e12, step: 10000 },
    { key: 'annualSavings', label: '每年可储蓄', type: 'number', unit: '元', min: 0, max: 1e9, step: 10000 },
    { key: 'annualReturn', label: '投资年化收益率', type: 'number', unit: '%', min: -50, max: 50, step: 0.1 },
    { key: 'inflation', label: '预期通胀率', type: 'number', unit: '%', min: 0, max: 30, step: 0.1 },
    { key: 'withdrawalRate', label: '安全提取率', type: 'number', unit: '%', min: 0.5, max: 20, step: 0.1, help: '常用 4%' },
  ],
  schema,
  defaults: {
    monthlyExpense: 10000,
    currentAge: 30,
    currentAssets: 200000,
    annualSavings: 120000,
    annualReturn: 6,
    inflation: 2.5,
    withdrawalRate: 4,
  },
  calculate: buildResult,
};
