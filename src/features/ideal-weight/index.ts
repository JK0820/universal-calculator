import { z } from 'zod';
import { round2 } from '../../core/format';
import type { CalculatorModule, CalculationResult } from '../../core/types';

const schema = z.object({
  gender: z.enum(['male', 'female']),
  height: z.number().min(100).max(250),
});

type Input = z.infer<typeof schema>;

const CM_PER_INCH = 2.54;

export function calculateIdealWeight(input: Input) {
  const inches = input.height / CM_PER_INCH;
  const over60 = Math.max(0, inches - 60);
  const devine = (input.gender === 'male' ? 50 : 45.5) + 2.3 * over60;
  const robinson = (input.gender === 'male' ? 52 : 49) + 1.9 * over60;
  const miller = (input.gender === 'male' ? 56.2 : 53.1) + 1.41 * over60;
  const heightM = input.height / 100;
  const bmiMin = 18.5 * heightM * heightM;
  const bmiMax = 23.9 * heightM * heightM;
  return {
    devine: round2(devine),
    robinson: round2(robinson),
    miller: round2(miller),
    healthyMin: round2(bmiMin),
    healthyMax: round2(bmiMax),
  };
}

function buildResult(input: Input): CalculationResult {
  const r = calculateIdealWeight(input);
  const inches = input.height / CM_PER_INCH;
  const over60 = Math.max(0, Number(inches.toFixed(1)) - 60);
  return {
    formula: 'Devine：男 50 + 2.3×(身高英寸 − 60) / 女 45.5 + 2.3×(身高英寸 − 60)；健康体重 = BMI 18.5–23.9 × 身高(m)²',
    substituted: `身高 ${input.height}cm = ${Number(inches.toFixed(1))} 英寸；超过 60 英寸部分 ${over60}`,
    steps: [
      { label: '身高换算', expression: `${input.height} cm ÷ 2.54`, result: `${Number(inches.toFixed(1))} 英寸` },
      { label: 'Devine 公式', expression: `${input.gender === 'male' ? 50 : 45.5} + 2.3 × ${over60}`, result: `${r.devine} kg` },
      { label: 'Robinson 公式', expression: `${input.gender === 'male' ? 52 : 49} + 1.9 × ${over60}`, result: `${r.robinson} kg` },
      { label: 'Miller 公式', expression: `${input.gender === 'male' ? 56.2 : 53.1} + 1.41 × ${over60}`, result: `${r.miller} kg` },
      { label: '健康 BMI 体重范围', expression: `18.5–23.9 × (${round2(input.height / 100)})²`, result: `${r.healthyMin} – ${r.healthyMax} kg` },
    ],
    diagrams: [{
      kind: 'bars',
      title: '理想体重对比 · 数形结合',
      items: [
        { label: '健康下限', value: r.healthyMin, valueText: `${r.healthyMin} kg`, color: '#7fa9e0' },
        { label: 'Devine 公式', value: r.devine, valueText: `${r.devine} kg`, color: '#4fb3a4' },
        { label: 'Robinson 公式', value: r.robinson, valueText: `${r.robinson} kg`, color: '#4fb3a4' },
        { label: 'Miller 公式', value: r.miller, valueText: `${r.miller} kg`, color: '#4fb3a4' },
        { label: '健康上限', value: r.healthyMax, valueText: `${r.healthyMax} kg`, color: '#7fa9e0' },
      ],
      unit: ' kg',
    }],
    summary: [
      { label: 'Devine 公式', value: `${r.devine} 公斤`, hint: '临床最常用', emphasis: true },
      { label: 'Robinson 公式', value: `${r.robinson} 公斤` },
      { label: 'Miller 公式', value: `${r.miller} 公斤` },
      { label: '健康体重范围（BMI）', value: `${r.healthyMin} – ${r.healthyMax} 公斤` },
      { label: '身高', value: `${input.height} 厘米`, hint: input.gender === 'male' ? '男性' : '女性' },
    ],
    notes: [
      '三种经典公式因样本人群不同结果略有差异，可取中位数参考。',
      '健康体重范围按中国成人 BMI 18.5–23.9 推算，不区分性别。',
      '理想体重仅供参考，肌肉量大的人可能高于公式值，不能作为医疗诊断依据。',
    ],
  };
}

export const idealWeightCalculator: CalculatorModule<Input> = {
  id: 'ideal-weight',
  name: '理想体重计算器',
  category: 'health',
  description: '用 Devine、Robinson、Miller 三种经典公式估算理想体重，并给出健康 BMI 体重范围',
  fields: [
    { key: 'gender', label: '性别', type: 'select', options: [{ label: '男', value: 'male' }, { label: '女', value: 'female' }] },
    { key: 'height', label: '身高', type: 'number', unit: '厘米', min: 100, max: 250, step: 1 },
  ],
  schema,
  defaults: { gender: 'male', height: 170 },
  calculate: buildResult,
};
