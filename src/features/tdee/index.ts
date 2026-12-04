import { z } from 'zod';
import { formatMoney, round2 } from '../../core/format';
import type { CalculatorModule, CalculationResult } from '../../core/types';

const schema = z.object({
  gender: z.enum(['male', 'female']),
  age: z.number().int().min(10).max(100),
  height: z.number().min(50).max(250),
  weight: z.number().min(10).max(300),
  activity: z.enum(['1.2', '1.375', '1.55', '1.725', '1.9']),
  goal: z.enum(['cut', 'keep', 'gain']),
});

type Input = z.infer<typeof schema>;

const ACTIVITY_LABELS: Record<Input['activity'], string> = {
  '1.2': '久坐（几乎不运动）',
  '1.375': '轻度（每周运动 1–3 次）',
  '1.55': '中度（每周运动 3–5 次）',
  '1.725': '高强度（每周运动 6–7 次）',
  '1.9': '极高（体力劳动或每天两练）',
};

const GOAL_LABELS: Record<Input['goal'], string> = {
  cut: '减脂（每日缺口约 20%）',
  keep: '维持体重',
  gain: '增肌（每日盈余约 10%）',
};

export function calculateTdee(input: Input) {
  const bmr = input.gender === 'male'
    ? 10 * input.weight + 6.25 * input.height - 5 * input.age + 5
    : 10 * input.weight + 6.25 * input.height - 5 * input.age - 161;
  const tdee = bmr * Number(input.activity);
  const factor = input.goal === 'cut' ? 0.8 : input.goal === 'gain' ? 1.1 : 1;
  const target = tdee * factor;
  const protein = input.weight * 1.6;
  const fat = (target * 0.25) / 9;
  const carbs = Math.max(0, (target - protein * 4 - fat * 9) / 4);
  return {
    bmr: round2(bmr),
    tdee: round2(tdee),
    target: round2(target),
    protein: round2(protein),
    fat: round2(fat),
    carbs: round2(carbs),
  };
}

function buildResult(input: Input): CalculationResult {
  const r = calculateTdee(input);
  return {
    formula: 'BMR = 10×体重 + 6.25×身高 − 5×年龄 ± 5/161（Mifflin-St Jeor）；TDEE = BMR × 活动系数',
    substituted: `BMR = 10×${input.weight} + 6.25×${input.height} − 5×${input.age} ${input.gender === 'male' ? '+ 5' : '− 161'}；TDEE = BMR × ${input.activity}`,
    steps: [
      { label: '计算基础代谢 BMR', expression: `10×${input.weight} + 6.25×${input.height} − 5×${input.age}`, result: `${formatMoney(r.bmr)} 千卡` },
      { label: '计算每日总消耗 TDEE', expression: `${formatMoney(r.bmr)} × ${input.activity}`, result: `${formatMoney(r.tdee)} 千卡` },
      { label: '按目标调整', expression: `目标系数 → ${formatMoney(r.target)} 千卡`, result: `蛋白质 ${r.protein}g / 脂肪 ${r.fat}g / 碳水 ${r.carbs}g` },
    ],
    diagrams: [{
      kind: 'bars',
      title: '每日热量分配 · 数形结合',
      items: [
        { label: '基础代谢 BMR', value: r.bmr, valueText: formatMoney(r.bmr), color: '#7fa9e0' },
        { label: '每日总消耗 TDEE', value: r.tdee, valueText: formatMoney(r.tdee), color: '#4fb3a4' },
        { label: '目标摄入', value: r.target, valueText: formatMoney(r.target), color: '#e8b84a' },
      ],
      unit: ' 千卡',
    }],
    summary: [
      { label: '建议每日摄入', value: `${formatMoney(r.target, 0)} 千卡`, hint: GOAL_LABELS[input.goal], emphasis: true },
      { label: '基础代谢 BMR', value: `${formatMoney(r.bmr, 0)} 千卡/天` },
      { label: '每日总消耗 TDEE', value: `${formatMoney(r.tdee, 0)} 千卡/天`, hint: ACTIVITY_LABELS[input.activity] },
      { label: '蛋白质建议', value: `${formatMoney(r.protein, 0)} 克/天（1.6 克/公斤体重）` },
      { label: '脂肪建议', value: `${formatMoney(r.fat, 0)} 克/天（约占 25% 热量）` },
      { label: '碳水建议', value: `${formatMoney(r.carbs, 0)} 克/天` },
    ],
    notes: [
      'BMR 用 Mifflin-St Jeor 公式估算，TDEE = BMR × 活动系数。',
      '三大营养素热量：蛋白质与碳水约 4 千卡/克，脂肪约 9 千卡/克。',
      '建议减脂缺口不超过 20%，过快减重容易流失肌肉。',
    ],
  };
}

export const tdeeCalculator: CalculatorModule<Input> = {
  id: 'tdee',
  name: '每日热量需求',
  category: 'health',
  description: '按 BMR 与活动系数计算 TDEE，给出减脂/维持/增肌建议',
  fields: [
    { key: 'gender', label: '性别', type: 'select', options: [
      { label: '男', value: 'male' }, { label: '女', value: 'female' },
    ] },
    { key: 'age', label: '年龄', type: 'number', unit: '岁', min: 10, max: 100, step: 1 },
    { key: 'height', label: '身高', type: 'number', unit: '厘米', min: 50, max: 250, step: 1 },
    { key: 'weight', label: '体重', type: 'number', unit: '公斤', min: 10, max: 300, step: 0.1 },
    {
      key: 'activity',
      label: '活动水平',
      type: 'select',
      options: [
        { label: '久坐（几乎不运动）', value: '1.2' },
        { label: '轻度（每周 1–3 次）', value: '1.375' },
        { label: '中度（每周 3–5 次）', value: '1.55' },
        { label: '高强度（每周 6–7 次）', value: '1.725' },
        { label: '极高（体力劳动/两练）', value: '1.9' },
      ],
    },
    {
      key: 'goal',
      label: '目标',
      type: 'select',
      options: [
        { label: '减脂', value: 'cut' },
        { label: '维持体重', value: 'keep' },
        { label: '增肌', value: 'gain' },
      ],
    },
  ],
  schema,
  defaults: { gender: 'male', age: 30, height: 170, weight: 65, activity: '1.55', goal: 'keep' },
  calculate: buildResult,
};
