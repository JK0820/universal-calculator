import { z } from 'zod';
import { formatMoney, round2 } from '../../core/format';
import type { CalculatorModule, CalculationResult } from '../../core/types';

const schema = z.object({
  distance: z.number().min(1).max(100000),
  fuelUsed: z.number().min(0.1).max(5000),
  price: z.number().min(0.1).max(20),
});

type Input = z.infer<typeof schema>;

export function calculateFuel(input: Input) {
  const per100 = (input.fuelUsed / input.distance) * 100;
  const totalCost = input.fuelUsed * input.price;
  const costPerKm = totalCost / input.distance;
  const level = per100 < 6 ? '省油' : per100 < 9 ? '正常' : per100 < 12 ? '偏高' : '油耗高';
  return {
    per100: round2(per100),
    totalCost: round2(totalCost),
    costPerKm: round2(costPerKm),
    costPer100: round2(per100 * input.price),
    level,
  };
}

function buildResult(input: Input): CalculationResult {
  const r = calculateFuel(input);
  return {
    formula: '百公里油耗 = 耗油量 ÷ 行驶里程 × 100；每公里油费 = 耗油量 × 油价 ÷ 行驶里程',
    substituted: `油耗 = ${input.fuelUsed} ÷ ${input.distance} × 100；油费 = ${input.fuelUsed} × ${input.price} ÷ ${input.distance}`,
    steps: [
      { label: '计算百公里油耗', expression: `${input.fuelUsed} ÷ ${input.distance} × 100`, result: 'L/100km' },
      { label: '计算每公里油费', expression: `${input.fuelUsed} × ${input.price} ÷ ${input.distance}`, result: '元/km' },
      { label: '本次总油费', expression: `${input.fuelUsed} × ${input.price}`, result: '元' },
    ],
    summary: [
      { label: '百公里油耗', value: `${r.per100.toFixed(2)} 升`, hint: r.level, emphasis: true },
      { label: '本次加油总花费', value: `${formatMoney(r.totalCost)} 元` },
      { label: '每公里油费', value: `${formatMoney(r.costPerKm, 3)} 元` },
      { label: '百公里油费', value: `${formatMoney(r.costPer100)} 元` },
      { label: '油耗水平', value: r.level, hint: '小型车 5–7L、紧凑型 6–9L、SUV 8–12L 常见' },
    ],
    chart: {
      title: '每百公里成本构成（元）',
      points: [
        { label: '百公里油费', value: r.costPer100 },
        { label: '百公里油耗(L)', value: r.per100 },
      ],
      yUnit: '',
    },
    notes: [
      '油耗 = 加油升数 ÷ 行驶里程 × 100；建议两次加油间里程至少 200 公里再记录。',
      '油价输入当地实时油价即可，结果随油价同步变化。',
    ],
  };
}

export const fuelConsumptionCalculator: CalculatorModule<Input> = {
  id: 'fuel-consumption',
  name: '油耗计算器',
  category: 'daily',
  description: '百公里油耗、每公里油费与油耗水平评估',
  fields: [
    { key: 'distance', label: '行驶里程', type: 'number', unit: '公里', min: 1, max: 100000, step: 1, placeholder: '两次加油间的里程' },
    { key: 'fuelUsed', label: '消耗油量', type: 'number', unit: '升', min: 0.1, max: 5000, step: 0.1, placeholder: '加了多少升油' },
    { key: 'price', label: '油价', type: 'number', unit: '元/升', min: 0.1, max: 20, step: 0.01, placeholder: '例如 7.8' },
  ],
  schema,
  defaults: { distance: 400, fuelUsed: 32, price: 7.8 },
  calculate: buildResult,
};
