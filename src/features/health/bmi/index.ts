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
