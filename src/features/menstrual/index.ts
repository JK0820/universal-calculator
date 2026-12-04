import { z } from 'zod';
import type { CalculatorModule, CalculationResult } from '../../core/types';

const schema = z.object({
  lastPeriod: z.string().min(1, '请选择月经来潮第一天'),
  cycleLength: z.number().int().min(20).max(60),
  periodDays: z.number().int().min(2).max(15),
});

type Input = z.infer<typeof schema>;

const DAY_MS = 86400000;

function addDays(dateStr: string, days: number): Date {
  return new Date(new Date(`${dateStr}T00:00:00Z`).getTime() + days * DAY_MS);
}

function fmt(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function calculateMenstrual(input: Input) {
  const next = addDays(input.lastPeriod, input.cycleLength);
  const nextNext = addDays(input.lastPeriod, input.cycleLength * 2);
  const ovulation = addDays(input.lastPeriod, input.cycleLength - 14);
  const fertileStart = addDays(input.lastPeriod, input.cycleLength - 14 - 5);
  const fertileEnd = addDays(input.lastPeriod, input.cycleLength - 14 + 1);
  const periodEnd = addDays(input.lastPeriod, input.periodDays - 1);
  return {
    nextPeriod: fmt(next),
    nextNextPeriod: fmt(nextNext),
    ovulation: fmt(ovulation),
    fertileStart: fmt(fertileStart),
    fertileEnd: fmt(fertileEnd),
    periodEnd: fmt(periodEnd),
  };
}

function buildResult(input: Input): CalculationResult {
  const r = calculateMenstrual(input);
  return {
    formula: '下次月经 = 本次月经第一天 + 周期天数；排卵日 = 下次月经 − 14 天；易孕窗 = 排卵前 5 天至排卵后 1 天',
    substituted: `周期 ${input.cycleLength} 天，经期 ${input.periodDays} 天；下次 = ${input.lastPeriod} + ${input.cycleLength}`,
    steps: [
      { label: '计算下次月经', expression: `${input.lastPeriod} + ${input.cycleLength} 天`, result: r.nextPeriod },
      { label: '计算排卵日', expression: `${r.nextPeriod} − 14 天`, result: r.ovulation },
      { label: '推算易孕窗', expression: '排卵前 5 天至排卵后 1 天', result: `${r.fertileStart} 至 ${r.fertileEnd}` },
      { label: '计算下下次月经', expression: `${input.lastPeriod} + ${input.cycleLength * 2} 天`, result: r.nextNextPeriod },
    ],
    diagrams: [{
      kind: 'bars',
      title: '周期时间轴 · 数形结合',
      items: [
        { label: `经期（${input.periodDays} 天）`, value: input.periodDays, valueText: `${input.lastPeriod} 起`, color: '#e07a5f' },
        { label: '卵泡期（增长）', value: Math.max(1, input.cycleLength - 14 - input.periodDays), valueText: '—', color: '#7fa9e0' },
        { label: `排卵日`, value: 1, valueText: r.ovulation, color: '#4fb3a4' },
        { label: '黄体期', value: 13, valueText: '排卵后约 14 天', color: '#e8b84a' },
      ],
      unit: ' 天',
    }],
    summary: [
      { label: '下次月经', value: r.nextPeriod, hint: '预计来潮第一天', emphasis: true },
      { label: '排卵日', value: r.ovulation, hint: '受孕概率最高' },
      { label: '易孕窗（排卵期）', value: `${r.fertileStart} 至 ${r.fertileEnd}`, hint: '排卵前 5 天至后 1 天' },
      { label: '本次经期结束', value: r.periodEnd },
      { label: '再下一次月经', value: r.nextNextPeriod },
    ],
    notes: [
      '排卵日按「下次月经 − 14 天」估算，仅适用于周期规律的女性。',
      '情绪、压力、疾病、作息等都会影响排卵时间，安全期避孕并不可靠。',
      '本工具不构成医疗建议；若周期紊乱或备孕困难，请咨询妇科医生。',
    ],
  };
}

export const menstrualCalculator: CalculatorModule<Input> = {
  id: 'menstrual',
  name: '生理期计算器',
  category: 'health',
  description: '推算下次月经、排卵日与易孕窗，附周期时间轴',
  fields: [
    { key: 'lastPeriod', label: '月经来潮第一天', type: 'text', placeholder: 'YYYY-MM-DD', help: '格式如 2026-05-20' },
    { key: 'cycleLength', label: '月经周期', type: 'number', unit: '天', min: 20, max: 60, step: 1, help: '两次月经第一天的间隔天数' },
    { key: 'periodDays', label: '经期天数', type: 'number', unit: '天', min: 2, max: 15, step: 1 },
  ],
  schema,
  defaults: { lastPeriod: '2026-05-20', cycleLength: 28, periodDays: 5 },
  calculate: buildResult,
};
