import { z } from 'zod';
import { formatMoney, round2 } from '../../../core/format';
import type { CalculatorModule, CalculationResult } from '../../../core/types';

const schema = z.object({
  height: z.number().min(50).max(250),
  weight: z.number().min(10).max(400),
  age: z.number().int().min(10).max(120),
  gender: z.enum(['male', 'female']),
});

type Input = z.infer<typeof schema>;

function buildResult(input: Input): CalculationResult {
  const heightMeters = input.height / 100;
  const bmi = input.weight / (heightMeters * heightMeters);
  const level = bmi < 18.5 ? '偏瘦' : bmi < 24 ? '正常' : bmi < 28 ? '超重' : '肥胖';
  const bmr = input.gender === 'male'
    ? 10 * input.weight + 6.25 * input.height - 5 * input.age + 5
    : 10 * input.weight + 6.25 * input.height - 5 * input.age - 161;
  const minWeight = 18.5 * heightMeters * heightMeters;
  const maxWeight = 23.9 * heightMeters * heightMeters;

  return {
    formula: 'BMI = 体重(kg) ÷ 身高(m)²；BMR（Mifflin-St Jeor）= 10×体重 + 6.25×身高 − 5×年龄 ± 5/161',
    substituted: `BMI = ${input.weight} ÷ (${round2(heightMeters)}²)；BMR = 10×${input.weight} + 6.25×${input.height} − 5×${input.age} ${input.gender === 'male' ? '+ 5' : '− 161'}`,
    steps: [
      { label: '身高换算', expression: `${input.height} cm ÷ 100`, result: `${heightMeters} m` },
      { label: '计算 BMI', expression: `${input.weight} ÷ (${heightMeters}²) = ${input.weight} ÷ ${round2(heightMeters * heightMeters)}`, result: round2(bmi).toFixed(2) },
      { label: '计算基础代谢 BMR', expression: `10×${input.weight} + 6.25×${input.height} − 5×${input.age}`, result: `${formatMoney(Math.round(bmr))} 千卡/天` },
    ],
    diagrams: [{
      kind: 'gauge',
      title: 'BMI 分级 · 数形结合',
      value: bmi,
      valueText: round2(bmi).toFixed(1),
      min: 14,
      max: 36,
      unit: 'BMI',
      zones: [
        { label: '偏瘦', from: 14, to: 18.5, color: '#7fa9e0' },
        { label: '正常', from: 18.5, to: 24, color: '#4fb3a4' },
        { label: '超重', from: 24, to: 28, color: '#e8b84a' },
        { label: '肥胖', from: 28, to: 36, color: '#e07a5f' },
      ],
    }],
    summary: [
      { label: 'BMI 指数', value: round2(bmi).toFixed(2), hint: level, emphasis: true },
      { label: '体重分类', value: level },
      { label: '基础代谢率 BMR', value: `${formatMoney(Math.round(bmr), 0)} 千卡/天` },
      { label: '健康体重范围', value: `${formatMoney(minWeight, 1)} – ${formatMoney(maxWeight, 1)} 公斤` },
    ],
    notes: [
      'BMI = 体重（kg）÷ 身高（m）的平方，中国成人参考：18.5–23.9 为正常。',
      'BMR 采用 Mifflin-St Jeor 公式估算，仅供参考，不能作为医疗诊断依据。',
    ],
  };
}

export const bmiCalculator: CalculatorModule<Input> = {
  id: 'bmi',
  name: 'BMI 与基础代谢',
  category: 'health',
  description: '身高体重算 BMI，并用 Mifflin-St Jeor 公式估算基础代谢率',
  fields: [
    { key: 'height', label: '身高', type: 'number', unit: '厘米', min: 50, max: 250, step: 1 },
    { key: 'weight', label: '体重', type: 'number', unit: '公斤', min: 10, max: 400, step: 0.1 },
    { key: 'age', label: '年龄', type: 'number', unit: '岁', min: 10, max: 120, step: 1 },
    {
      key: 'gender',
      label: '性别',
      type: 'select',
      options: [
        { label: '男', value: 'male' },
        { label: '女', value: 'female' },
      ],
    },
  ],
  schema,
  defaults: { height: 170, weight: 65, age: 30, gender: 'male' },
  calculate: buildResult,
};
