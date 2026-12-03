import { z } from 'zod';
import { round2 } from '../../core/format';
import type { CalculatorModule, CalculationResult, FieldDef } from '../../core/types';

const schema = z.object({
  gender: z.enum(['male', 'female']),
  height: z.number().min(50).max(250),
  weight: z.number().min(10).max(300),
  waist: z.number().min(30).max(200),
  neck: z.number().min(20).max(80),
  hip: z.number().min(30).max(200),
});

type Input = z.infer<typeof schema>;

export function bodyFatRate(input: Input): number {
  if (input.gender === 'male') {
    if (input.waist <= input.neck) throw new Error('男性腰围需要大于颈围，请检查测量值');
    const value = 495
      / (1.0324 - 0.19077 * Math.log10(input.waist - input.neck) + 0.15456 * Math.log10(input.height))
      - 450;
    return round2(value);
  }
  const sum = input.waist + input.hip - input.neck;
  if (sum <= 0) throw new Error('腰围 + 臀围需要大于颈围，请检查测量值');
  const value = 495
    / (1.29579 - 0.35004 * Math.log10(sum) + 0.221 * Math.log10(input.height))
    - 450;
  return round2(value);
}

function levelFor(gender: 'male' | 'female', bf: number): string {
  if (gender === 'male') {
    if (bf < 10) return '偏低（运动员水平以下）';
    if (bf < 20) return '正常';
    if (bf < 25) return '偏高';
    return '肥胖';
  }
  if (bf < 15) return '偏低（运动员水平以下）';
  if (bf < 25) return '正常';
  if (bf < 30) return '偏高';
  return '肥胖';
}

const resolveFields = (values: Record<string, unknown>): FieldDef[] => {
  const base: FieldDef[] = [
    { key: 'gender', label: '性别', type: 'select', options: [
      { label: '男', value: 'male' }, { label: '女', value: 'female' },
    ] },
    { key: 'height', label: '身高', type: 'number', unit: '厘米', min: 50, max: 250, step: 1 },
    { key: 'weight', label: '体重', type: 'number', unit: '公斤', min: 10, max: 300, step: 0.1 },
    { key: 'waist', label: '腰围', type: 'number', unit: '厘米', min: 30, max: 200, step: 0.1, help: '肚脐水平一圈' },
    { key: 'neck', label: '颈围', type: 'number', unit: '厘米', min: 20, max: 80, step: 0.1, help: '喉结下方一圈' },
  ];
  if (String(values.gender ?? 'male') === 'female') {
    base.push({ key: 'hip', label: '臀围', type: 'number', unit: '厘米', min: 30, max: 200, step: 0.1, help: '臀部最宽处一圈' });
  } else {
    base.push({ key: 'hip', label: '臀围（男性无需填写）', type: 'number', unit: '厘米', min: 30, max: 200, step: 0.1, help: '保持默认值即可' });
  }
  return base;
};

function buildResult(input: Input): CalculationResult {
  const bf = bodyFatRate(input);
  const fatMass = round2((input.weight * bf) / 100);
  const leanMass = round2(input.weight - fatMass);
  return {
    summary: [
      { label: '体脂率', value: `${bf.toFixed(1)}%`, hint: levelFor(input.gender, bf), emphasis: true },
      { label: '体重分级', value: levelFor(input.gender, bf) },
      { label: '脂肪重量', value: `${fatMass.toFixed(1)} 公斤` },
      { label: '瘦体重（去脂体重）', value: `${leanMass.toFixed(1)} 公斤` },
    ],
    notes: [
      '采用美国海军（Navy）围度法：男性用颈围、腰围，女性额外需要臀围。',
      '体脂分级为一般参考值，运动员与老年人群体差异较大。',
      '测量建议早晨空腹、放松站立，皮尺水平贴合皮肤不勒紧。',
    ],
  };
}

export const bodyFatCalculator: CalculatorModule<Input> = {
  id: 'body-fat',
  name: '体脂率计算器',
  category: 'health',
  description: '用 Navy 围度法估算体脂率、脂肪重量与瘦体重',
  fields: resolveFields,
  schema,
  defaults: { gender: 'male', height: 170, weight: 65, waist: 80, neck: 38, hip: 95 },
  calculate: buildResult,
};
