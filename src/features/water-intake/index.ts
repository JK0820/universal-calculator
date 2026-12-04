import { z } from 'zod';
import { formatMoney, round2 } from '../../core/format';
import type { CalculatorModule, CalculationResult } from '../../core/types';

const schema = z.object({
  weight: z.number().min(20).max(250),
  activity: z.enum(['low', 'medium', 'high']),
  climate: z.enum(['normal', 'hot']),
  cups: z.number().int().min(0).max(30),
});

type Input = z.infer<typeof schema>;

const ACT_ML_PER_KG = { low: 30, medium: 35, high: 40 } as const;
const CLIMATE_EXTRA = { normal: 0, hot: 5 } as const;

export function calculateWaterIntake(input: Input) {
  const base = input.weight * ACT_ML_PER_KG[input.activity];
  const extra = input.weight * CLIMATE_EXTRA[input.climate];
  const totalMl = base + extra;
  const cupMl = 250;
  const cupsEquivalent = totalMl / cupMl;
  const currentMl = input.cups * cupMl;
  const gapMl = totalMl - currentMl;
  return {
    baseMl: round2(base),
    extraMl: round2(extra),
    totalMl: round2(totalMl),
    totalLiters: round2(totalMl / 1000),
    cupsEquivalent: round2(cupsEquivalent),
    currentMl: round2(currentMl),
    gapMl: round2(gapMl),
  };
}

function buildResult(input: Input): CalculationResult {
  const r = calculateWaterIntake(input);
  return {
    formula: '每日建议饮水 = 体重(kg) × 活动系数(30–40 ml/kg) + 炎热天气额外 5 ml/kg',
    substituted: `${input.weight} × ${ACT_ML_PER_KG[input.activity]} + ${input.weight} × ${CLIMATE_EXTRA[input.climate]} = ${r.totalMl} ml`,
    steps: [
      { label: '基础需水', expression: `${input.weight} × ${ACT_ML_PER_KG[input.activity]} ml/kg`, result: `${formatMoney(r.baseMl, 0)} ml` },
      { label: '气候额外补充', expression: input.climate === 'hot' ? `${input.weight} × 5 ml/kg` : '常温无额外', result: `${formatMoney(r.extraMl, 0)} ml` },
      { label: '合计每日建议', expression: '两部分相加', result: `${formatMoney(r.totalMl, 0)} ml ≈ ${r.totalLiters} 升` },
      { label: '折合杯数', expression: `${formatMoney(r.totalMl, 0)} ÷ 250 ml/杯`, result: `约 ${r.cupsEquivalent} 杯` },
    ],
    diagrams: [{
      kind: 'bars',
      title: '饮水量对照 · 数形结合',
      items: [
        { label: '每日建议饮水', value: r.totalMl, valueText: `${r.totalMl} ml`, color: '#4fb3a4' },
        { label: `你已喝 ${input.cups} 杯`, value: r.currentMl, valueText: `${r.currentMl} ml`, color: '#7fa9e0' },
        { label: r.gapMl > 0 ? '还差' : '已达标（超出）', value: Math.abs(r.gapMl), valueText: `${Math.abs(r.gapMl)} ml`, color: r.gapMl > 0 ? '#e8b84a' : '#4fb3a4' },
      ],
      unit: ' ml',
    }],
    summary: [
      { label: '每日建议饮水', value: `${formatMoney(r.totalMl, 0)} 毫升`, hint: `约 ${r.totalLiters} 升 / ${r.cupsEquivalent} 杯`, emphasis: true },
      { label: '基础需水', value: `${formatMoney(r.baseMl, 0)} 毫升`, hint: `活动量${input.activity === 'low' ? '低' : input.activity === 'medium' ? '中' : '高'}` },
      { label: '气候额外', value: `${formatMoney(r.extraMl, 0)} 毫升`, hint: input.climate === 'hot' ? '炎热天气' : '常温' },
      { label: '当前摄入（按杯计）', value: `${formatMoney(r.currentMl, 0)} 毫升`, hint: `${input.cups} 杯 × 250 ml` },
      { label: '还需补充', value: r.gapMl > 0 ? `${formatMoney(r.gapMl, 0)} 毫升` : '已满足', hint: r.gapMl > 0 ? '继续喝水' : '保持即可' },
    ],
    notes: [
      '活动系数：久坐 30 ml/kg、中等活动 35 ml/kg、高强度/大量出汗 40 ml/kg；炎热天气再 +5 ml/kg。',
      '食物中也可获取约 20% 水分，此估算为直接饮水量参考。',
      '心衰、肾病等需限水者请遵医嘱，本工具不构成医疗建议。',
    ],
  };
}

export const waterIntakeCalculator: CalculatorModule<Input> = {
  id: 'water-intake',
  name: '每日饮水量计算器',
  category: 'health',
  description: '按体重与活动量估算每日建议饮水量，折合杯数并计算还需喝多少',
  fields: [
    { key: 'weight', label: '体重', type: 'number', unit: '公斤', min: 20, max: 250, step: 0.5 },
    {
      key: 'activity',
      label: '活动量',
      type: 'select',
      options: [
        { label: '久坐少动', value: 'low' },
        { label: '中等活动', value: 'medium' },
        { label: '高强度/大量出汗', value: 'high' },
      ],
    },
    {
      key: 'climate',
      label: '环境',
      type: 'select',
      options: [
        { label: '常温', value: 'normal' },
        { label: '炎热/高温作业', value: 'hot' },
      ],
    },
    { key: 'cups', label: '今天已喝', type: 'number', unit: '杯', min: 0, max: 30, step: 1, help: '每杯约 250 毫升' },
  ],
  schema,
  defaults: { weight: 65, activity: 'medium', climate: 'normal', cups: 3 },
  calculate: buildResult,
};
