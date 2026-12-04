import { z } from 'zod';
import { formatMoney, round2 } from '../../core/format';
import type { CalculatorModule, CalculationResult } from '../../core/types';

const schema = z.object({
  amount: z.number().min(0).max(1e12),
  years: z.number().int().min(0).max(100),
  rate: z.number().min(-20).max(50),
});

type Input = z.infer<typeof schema>;

export function calculateInflation(input: Input) {
  const factor = Math.pow(1 + input.rate / 100, input.years);
  return {
    factor,
    futureNominal: round2(input.amount * factor),
    futurePurchasingPower: round2(input.amount / factor),
    presentEquivalent: round2(input.amount / factor),
  };
}

function buildResult(input: Input): CalculationResult {
  const result = calculateInflation(input);
  const displayYears = Math.min(input.years, 30);
  const rows = Array.from({ length: displayYears }, (_, index) => {
    const year = index + 1;
    const factor = Math.pow(1 + input.rate / 100, year);
    return [
      `第 ${year} 年`,
      formatMoney(round2(input.amount * factor)),
      formatMoney(round2(input.amount / factor)),
    ] as (string | number)[];
  });

  return {
    formula: '实际购买力 = 金额 ÷ (1 + 通胀率)^年数；未来名义金额 = 金额 × (1 + 通胀率)^年数',
    substituted: `购买力 = ${input.amount} ÷ (1 + ${input.rate}%)^${input.years}；名义 = ${input.amount} × (1 + ${input.rate}%)^${input.years}`,
    steps: [
      { label: '计算通胀累积系数', expression: `(1 + ${input.rate}%)^${input.years}`, result: result.factor.toFixed(4) },
      { label: '未来名义金额', expression: `${input.amount} × ${result.factor.toFixed(4)}`, result: `${formatMoney(result.futureNominal)} 元` },
      { label: '当前金额的实际购买力', expression: `${input.amount} ÷ ${result.factor.toFixed(4)}`, result: `${formatMoney(result.futurePurchasingPower)} 元` },
    ],
    summary: [
      { label: '未来名义金额', value: `${formatMoney(result.futureNominal)} 元`, hint: `${input.years} 年后`, emphasis: true },
      { label: '实际购买力', value: `${formatMoney(result.futurePurchasingPower)} 元`, hint: '按当前物价' },
      { label: '未来金额折合现值', value: `${formatMoney(result.presentEquivalent)} 元` },
      { label: '通胀累计倍率', value: `${result.factor.toFixed(4)} 倍` },
      { label: '本金', value: `${formatMoney(input.amount)} 元` },
      { label: '年通胀率', value: `${input.rate}%` },
    ],
    table: displayYears > 0 ? {
      title: '逐年购买力变化',
      columns: ['年份', '名义金额（元）', '实际购买力（元）'],
      rows,
    } : undefined,
    chart: displayYears > 0 ? {
      title: '实际购买力（元）',
      points: rows.map((row, index) => ({
        label: `第${index + 1}年`,
        value: Number(String(row[2]).replace(/,/g, '')),
      })),
      yUnit: '元',
    } : undefined,
    notes: [
      '按固定年通胀率复利计算：名义金额 = 本金 × (1 + 通胀率)^年数。',
      '实际购买力 = 本金 ÷ (1 + 通胀率)^年数，反映未来名义金额的当前价值。',
      '通胀率为估算值，实际物价变化因品类与地区而异。',
    ],
  };
}

export const inflationCalculator: CalculatorModule<Input> = {
  id: 'inflation',
  name: '通货膨胀计算器',
  category: 'finance',
  description: '测算通胀下的名义金额、实际购买力与现值折算',
  fields: [
    { key: 'amount', label: '金额', type: 'number', unit: '元', min: 0, max: 1e12, step: 100 },
    { key: 'years', label: '年数', type: 'number', unit: '年', min: 0, max: 100, step: 1 },
    { key: 'rate', label: '年通胀率', type: 'number', unit: '%', min: -20, max: 50, step: 0.1, help: '通常 2%–3%' },
  ],
  schema,
  defaults: { amount: 100000, years: 20, rate: 2.5 },
  calculate: buildResult,
};
