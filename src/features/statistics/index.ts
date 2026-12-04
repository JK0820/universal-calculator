import { z } from 'zod';
import { formatMoney, round2 } from '../../core/format';
import type { CalculatorModule, CalculationResult } from '../../core/types';

const schema = z.object({
  data: z.string().min(1),
});

type Input = z.infer<typeof schema>;

export interface Stats {
  count: number;
  sum: number;
  mean: number;
  median: number;
  modes: number[];
  sampleVariance: number;
  populationVariance: number;
  sampleStd: number;
  min: number;
  max: number;
}

export function parseNumbers(text: string): number[] {
  const tokens = text.split(/[\s,，、;；]+/).filter(Boolean);
  const values = tokens.map(Number).filter((v) => Number.isFinite(v));
  if (values.length < 2) {
    throw new Error('请输入至少 2 个有效数字，用逗号或空格分隔');
  }
  return values;
}

export function calculateStats(values: number[]): Stats {
  const sorted = [...values].sort((a, b) => a - b);
  const n = sorted.length;
  const sum = values.reduce((acc, v) => acc + v, 0);
  const mean = sum / n;
  const median = n % 2 === 1
    ? sorted[(n - 1) / 2]
    : (sorted[n / 2 - 1] + sorted[n / 2]) / 2;

  const counts = new Map<number, number>();
  values.forEach((v) => counts.set(v, (counts.get(v) ?? 0) + 1));
  const maxCount = Math.max(...counts.values());
  const modes = maxCount > 1
    ? [...counts.entries()].filter(([, c]) => c === maxCount).map(([v]) => v).sort((a, b) => a - b)
    : [];

  const squaredDiff = values.reduce((acc, v) => acc + (v - mean) ** 2, 0);
  return {
    count: n,
    sum,
    mean,
    median,
    modes,
    sampleVariance: n > 1 ? squaredDiff / (n - 1) : 0,
    populationVariance: squaredDiff / n,
    sampleStd: n > 1 ? Math.sqrt(squaredDiff / (n - 1)) : 0,
    min: sorted[0],
    max: sorted[n - 1],
  };
}

function buildResult(input: Input): CalculationResult {
  const s = calculateStats(parseNumbers(input.data));
  const modeText = s.modes.length ? s.modes.map((v) => formatMoney(v)).join('、') : '无（各数只出现一次）';
  return {
    formula: '平均数 x̄ = Σx ÷ n；样本方差 s² = Σ(x − x̄)² ÷ (n−1)；标准差 s = √s²',
    substituted: `n = ${s.count}，Σx = ${round2(s.sum)}；x̄ = ${round2(s.sum)} ÷ ${s.count}`,
    steps: [
      { label: '计算总和与个数', expression: 'Σx，n', result: `Σx = ${round2(s.sum)}，n = ${s.count}` },
      { label: '计算平均数', expression: `${round2(s.sum)} ÷ ${s.count}`, result: `${formatMoney(round2(s.mean), 4)}` },
      { label: '计算样本方差', expression: 'Σ(x − x̄)² ÷ (n−1)', result: `${formatMoney(round2(s.sampleVariance), 4)}` },
      { label: '计算标准差', expression: `√方差`, result: `${formatMoney(round2(s.sampleStd), 4)}` },
    ],
    summary: [
      { label: '平均数', value: formatMoney(round2(s.mean), 4), emphasis: true },
      { label: '中位数', value: formatMoney(round2(s.median), 4) },
      { label: '众数', value: modeText },
      { label: '样本方差 / 标准差', value: `${formatMoney(round2(s.sampleVariance), 4)} / ${formatMoney(round2(s.sampleStd), 4)}` },
      { label: '总体方差', value: formatMoney(round2(s.populationVariance), 4) },
      { label: '总和与个数', value: `${formatMoney(round2(s.sum), 4)}（共 ${s.count} 个数）` },
      { label: '最小值 / 最大值', value: `${formatMoney(s.min)} / ${formatMoney(s.max)}` },
    ],
    notes: [
      '样本方差除以 n−1，总体方差除以 n；日常估算多用样本标准差。',
      '数字之间用逗号、空格或换行分隔即可。',
    ],
  };
}

export const statisticsCalculator: CalculatorModule<Input> = {
  id: 'statistics',
  name: '统计计算器',
  category: 'math',
  description: '一组数的平均数、中位数、众数、方差与标准差',
  fields: [
    { key: 'data', label: '数据组', type: 'text', placeholder: '例如：2, 4, 4, 4, 5, 5, 7, 9', help: '用逗号或空格分隔多个数字' },
  ],
  schema,
  defaults: { data: '2, 4, 4, 4, 5, 5, 7, 9' },
  calculate: buildResult,
};
