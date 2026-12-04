import { z } from 'zod';
import type { CalculatorModule, CalculationResult } from '../../core/types';

const schema = z.object({
  lastPeriod: z.string().min(1, '请选择末次月经第一天'),
});

type Input = z.infer<typeof schema>;

const DAY_MS = 86400000;

function addDays(dateStr: string, days: number): Date {
  const base = new Date(`${dateStr}T00:00:00Z`);
  return new Date(base.getTime() + days * DAY_MS);
}

function fmt(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function diffDays(from: Date, to: Date): number {
  return Math.round((to.getTime() - from.getTime()) / DAY_MS);
}

export function calculateDueDate(input: Input) {
  const lmp = new Date(`${input.lastPeriod}T00:00:00Z`);
  if (Number.isNaN(lmp.getTime())) throw new Error('末次月经日期格式不正确');
  const due = addDays(input.lastPeriod, 280);
  const today = new Date();
  const todayUtc = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate()));
  const gestationDays = diffDays(lmp, todayUtc);
  const gestationWeeks = Math.max(0, Math.floor(gestationDays / 7));
  const gestationRest = Math.max(0, gestationDays % 7);
  const daysLeft = diffDays(todayUtc, due);
  const trimester = gestationWeeks < 13 ? '孕早期' : gestationWeeks < 28 ? '孕中期' : '孕晚期';
  return {
    due: fmt(due),
    gestationWeeks,
    gestationRest,
    gestationDays: Math.max(0, gestationDays),
    daysLeft,
    trimester,
  };
}

function buildResult(input: Input): CalculationResult {
  const r = calculateDueDate(input);
  return {
    formula: '预产期（Naegele 法则）= 末次月经第一天 + 280 天（40 周）；孕周 =（今天 − 末次月经）÷ 7',
    substituted: `末次月经 ${input.lastPeriod} + 280 天 = ${r.due}`,
    steps: [
      { label: '确认末次月经', expression: `LMP = ${input.lastPeriod}`, result: '起算点' },
      { label: '加 280 天', expression: `${input.lastPeriod} + 280`, result: r.due },
      { label: '计算当前孕周', expression: `(今天 − ${input.lastPeriod}) ÷ 7`, result: `${r.gestationWeeks} 周 ${r.gestationRest} 天` },
      { label: '判断孕程阶段', expression: '按孕周划分三段', result: r.trimester },
    ],
    diagrams: [{
      kind: 'gauge',
      title: '孕程进度 · 数形结合',
      value: r.gestationWeeks,
      valueText: `${r.gestationWeeks} 周`,
      min: 0,
      max: 42,
      unit: '孕周',
      zones: [
        { label: '孕早期', from: 0, to: 13, color: '#7fa9e0' },
        { label: '孕中期', from: 13, to: 28, color: '#4fb3a4' },
        { label: '孕晚期', from: 28, to: 42, color: '#e8b84a' },
      ],
    }],
    summary: [
      { label: '预产期', value: r.due, hint: '按 280 天估算', emphasis: true },
      { label: '当前孕周', value: `${r.gestationWeeks} 周 ${r.gestationRest} 天` },
      { label: '距离预产期', value: r.daysLeft > 0 ? `还有 ${r.daysLeft} 天` : `已超预产期 ${Math.abs(r.daysLeft)} 天` },
      { label: '孕程阶段', value: r.trimester },
    ],
    notes: [
      'Naegele 法则按末次月经第一天 + 280 天（40 周）估算，适用于月经周期规律（约 28 天）的孕妇。',
      '仅约 5% 的宝宝在预产期当天出生，37–42 周之间分娩均属足月。',
      '预产期仅供参考，实际产检请以医院超声核对孕周为准。',
    ],
  };
}

export const dueDateCalculator: CalculatorModule<Input> = {
  id: 'due-date',
  name: '预产期计算器',
  category: 'health',
  description: '按 Naegele 法则由末次月经推算预产期，显示当前孕周与孕程阶段',
  fields: [
    { key: 'lastPeriod', label: '末次月经第一天', type: 'text', placeholder: 'YYYY-MM-DD', help: '格式如 2026-03-01' },
  ],
  schema,
  defaults: { lastPeriod: '2026-03-01' },
  calculate: buildResult,
};
