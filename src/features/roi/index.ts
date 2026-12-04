import { z } from 'zod';
import { formatMoney, formatPercent, round2 } from '../../core/format';
import type { CalculatorModule, CalculationResult } from '../../core/types';

const schema = z.object({
  initial: z.number().min(0.01).max(1e12),
  finalValue: z.number().min(0).max(1e12),
  years: z.number().min(0.1).max(100),
});

type Input = z.infer<typeof schema>;

export function calculateRoi(input: Input) {
  const multiple = input.finalValue / input.initial;
  const profit = input.finalValue - input.initial;
  return {
    profit: round2(profit),
    multiple: round2(multiple),
    totalReturn: round2((multiple - 1) * 100),
    annualized: round2((Math.pow(multiple, 1 / input.years) - 1) * 100),
  };
}

function buildResult(input: Input): CalculationResult {
  const result = calculateRoi(input);
  return {
    formula: '总收益率 = (期末价值 − 初始投入) ÷ 初始投入 × 100%；年化收益率 = (期末价值 ÷ 初始投入)^(1÷年数) − 1',
    substituted: `总收益率 = (${input.finalValue} − ${input.initial}) ÷ ${input.initial} × 100%；年化 = (${input.finalValue} ÷ ${input.initial})^(1÷${input.years}) − 1`,
    steps: [
      { label: '累计盈亏', expression: `${input.finalValue} − ${input.initial}`, result: `${formatMoney(result.profit)} 元` },
      { label: '投资倍率', expression: `${input.finalValue} ÷ ${input.initial}`, result: `${result.multiple.toFixed(4)} 倍` },
      { label: '总收益率', expression: `(${result.multiple.toFixed(4)} − 1) × 100%`, result: formatPercent(result.totalReturn) },
      { label: '年化收益率', expression: `${result.multiple.toFixed(4)}^(1÷${input.years}) − 1`, result: formatPercent(result.annualized) },
    ],
    summary: [
      { label: '总收益率', value: formatPercent(result.totalReturn), emphasis: true },
      { label: '年化收益率', value: formatPercent(result.annualized) },
      { label: '投资倍率', value: `${result.multiple.toFixed(4)} 倍` },
      { label: '累计盈亏', value: `${formatMoney(result.profit)} 元` },
      { label: '初始投入', value: `${formatMoney(input.initial)} 元` },
      { label: '期末价值', value: `${formatMoney(input.finalValue)} 元` },
    ],
    notes: [
      '总收益率 =（期末价值 − 初始投入）÷ 初始投入。',
      '年化收益率按复利折算： (期末价值 ÷ 初始投入)^(1 ÷ 年数) − 1。',
      '仅适用于单次投入、单次取出的情形；中途追加或赎回需使用 IRR 计算。',
      '未考虑税费、手续费与通胀影响。',
    ],
  };
}

export const roiCalculator: CalculatorModule<Input> = {
  id: 'roi',
  name: '投资回报率 ROI',
  category: 'finance',
  description: '总收益率、年化收益率与投资倍率测算',
  fields: [
    { key: 'initial', label: '初始投入', type: 'number', unit: '元', min: 0.01, max: 1e12, step: 1000 },
    { key: 'finalValue', label: '期末价值', type: 'number', unit: '元', min: 0, max: 1e12, step: 1000 },
    { key: 'years', label: '持有年数', type: 'number', unit: '年', min: 0.1, max: 100, step: 0.5 },
  ],
  schema,
  defaults: { initial: 100000, finalValue: 150000, years: 5 },
  calculate: buildResult,
};
