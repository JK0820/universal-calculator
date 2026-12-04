import { z } from 'zod';
import { formatMoney, round2 } from '../../core/format';
import type { CalculatorModule, CalculationResult } from '../../core/types';

const ACTIVITIES: Record<string, { label: string; met: number }> = {
  walk: { label: '步行（5 km/h）', met: 3.5 },
  briskWalk: { label: '快走（6.5 km/h）', met: 5 },
  run: { label: '慢跑（8 km/h）', met: 8.3 },
  cycle: { label: '骑车（16 km/h）', met: 6.8 },
  swim: { label: '游泳（自由泳）', met: 8 },
  yoga: { label: '瑜伽', met: 2.5 },
  strength: { label: '力量训练', met: 5 },
  jumpRope: { label: '跳绳', met: 11 },
  dance: { label: '跳舞（中等强度）', met: 5 },
  basketball: { label: '篮球', met: 6.5 },
  badminton: { label: '羽毛球', met: 5.5 },
  hiit: { label: 'HIIT 高强度间歇', met: 8.5 },
  housework: { label: '家务（拖地等）', met: 3.3 },
  climbStairs: { label: '爬楼梯', met: 8 },
};

const schema = z.object({
  activity: z.enum(Object.keys(ACTIVITIES) as [string, ...string[]]),
  weight: z.number().min(20).max(250),
  minutes: z.number().min(1).max(600),
});

type Input = z.infer<typeof schema>;

export function calculateCalorieBurn(input: Input) {
  const act = ACTIVITIES[input.activity] ?? ACTIVITIES.walk;
  const hours = input.minutes / 60;
  const kcal = act.met * input.weight * hours;
  return {
    met: act.met,
    label: act.label,
    kcal: round2(kcal),
    hours: round2(hours),
  };
}

function buildResult(input: Input): CalculationResult {
  const r = calculateCalorieBurn(input);
  return {
    formula: '消耗热量（千卡）= MET × 体重(kg) × 时长(小时)',
    substituted: `MET = ${r.met}，体重 = ${input.weight} kg，时长 = ${input.minutes} 分钟 = ${r.hours} 小时`,
    steps: [
      { label: '查询活动 MET 值', expression: r.label, result: `MET = ${r.met}` },
      { label: '时长换算', expression: `${input.minutes} 分钟 ÷ 60`, result: `${r.hours} 小时` },
      { label: '计算消耗', expression: `${r.met} × ${input.weight} × ${r.hours}`, result: `${formatMoney(r.kcal)} 千卡` },
    ],
    diagrams: [{
      kind: 'bars',
      title: '热量消耗对比 · 数形结合',
      items: [
        { label: r.label, value: r.kcal, valueText: `${r.kcal}`, color: '#4fb3a4' },
        { label: '一碗米饭（约 232 千卡）', value: 232, valueText: '232', color: '#e8b84a' },
        { label: '步行 30 分钟对照', value: round2(3.5 * input.weight * 0.5), valueText: String(round2(3.5 * input.weight * 0.5)), color: '#7fa9e0' },
      ],
      unit: ' 千卡',
    }],
    summary: [
      { label: '消耗热量', value: `${formatMoney(r.kcal)} 千卡`, hint: r.label, emphasis: true },
      { label: 'MET 值', value: String(r.met), hint: '代谢当量' },
      { label: '运动时长', value: `${input.minutes} 分钟` },
      { label: '体重', value: `${input.weight} 公斤` },
    ],
    notes: [
      'MET（代谢当量）：1 MET ≈ 静坐代谢率 1 千卡/(kg·h)，数值来自《体力活动纲要》常见活动均值。',
      '实际消耗受体脂率、运动强度、环境温度等影响，误差约 ±10–20%。',
      '体重越大同等运动消耗越多；运动后过量氧耗（EPOC）未计入。',
    ],
  };
}

export const calorieBurnCalculator: CalculatorModule<Input> = {
  id: 'calorie-burn',
  name: '卡路里消耗计算器',
  category: 'health',
  description: '按 MET 代谢当量估算步行、跑步、游泳等 14 种运动的热量消耗',
  fields: [
    {
      key: 'activity',
      label: '运动类型',
      type: 'select',
      options: Object.entries(ACTIVITIES).map(([value, meta]) => ({ label: meta.label, value })),
    },
    { key: 'weight', label: '体重', type: 'number', unit: '公斤', min: 20, max: 250, step: 0.5 },
    { key: 'minutes', label: '运动时长', type: 'number', unit: '分钟', min: 1, max: 600, step: 5 },
  ],
  schema,
  defaults: { activity: 'run', weight: 65, minutes: 30 },
  calculate: buildResult,
};
