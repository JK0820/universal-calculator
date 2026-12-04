import { z } from 'zod';
import { formatMoney, round2 } from '../../core/format';
import type { CalculatorModule, CalculationResult } from '../../core/types';

const schema = z.object({
  price: z.number().min(0.01).max(1e7),
  discount: z.number().min(0.1).max(9.99),
  full: z.number().min(0).max(1e7),
  cut: z.number().min(0).max(1e7),
});

type Input = z.infer<typeof schema>;

export function calculateDiscount(input: Input) {
  const discountPrice = round2((input.price * input.discount) / 10);
  const hasReduction = input.full > 0 && input.cut > 0;
  const reductionPrice = hasReduction && input.price >= input.full ? round2(input.price - input.cut) : null;
  const stackedPrice = hasReduction && discountPrice >= input.full ? round2(discountPrice - input.cut) : null;
  const candidates = [discountPrice, ...(reductionPrice === null ? [] : [reductionPrice]), ...(stackedPrice === null ? [] : [stackedPrice])];
  const best = round2(Math.min(...candidates));
  const bestLabel = best === stackedPrice
    ? '折上折 + 满减叠加'
    : best === reductionPrice ? '直接满减' : '直接打折';
  return {
    discountPrice,
    reductionPrice,
    stackedPrice,
    best,
    bestLabel,
    saved: round2(input.price - best),
  };
}

function buildResult(input: Input): CalculationResult {
  const r = calculateDiscount(input);
  const summary = [
    { label: '最优到手价', value: `${formatMoney(r.best)} 元`, hint: r.bestLabel, emphasis: true },
    { label: `打 ${input.discount} 折后`, value: `${formatMoney(r.discountPrice)} 元` },
  ];
  if (r.reductionPrice !== null) {
    summary.push({ label: `满 ${formatMoney(input.full, 0)} 减 ${formatMoney(input.cut, 0)} 后`, value: `${formatMoney(r.reductionPrice)} 元` });
  } else if (input.full > 0 && input.cut > 0) {
    summary.push({ label: '满减活动', value: `未达门槛（满 ${formatMoney(input.full, 0)} 元才可减）` });
  }
  if (r.stackedPrice !== null) {
    summary.push({ label: '折后叠满减', value: `${formatMoney(r.stackedPrice)} 元` });
  }
  summary.push({ label: '共节省', value: `${formatMoney(r.saved)} 元` });
  return {
    formula: '折后价 = 原价 × (折扣 ÷ 10)；满减价 = 原价 − 减免（达标时）；叠加 = 折后价 − 减免',
    substituted: `原价 ${input.price}，折扣 ${input.discount} 折，满 ${input.full} 减 ${input.cut}`,
    steps: [
      { label: '计算直接打折', expression: `${input.price} × ${input.discount} ÷ 10`, result: `${formatMoney(r.discountPrice)} 元` },
      { label: '计算满减', expression: `${input.price} − ${input.cut}（达标判断）`, result: r.reductionPrice !== null ? `${formatMoney(r.reductionPrice)} 元` : '不达标' },
      { label: '对比叠加方案', expression: '先打折再满减 vs 单独使用', result: `最优到手 ${formatMoney(r.best)} 元` },
    ],
    diagrams: [{
      kind: 'bars',
      title: '优惠方案对比 · 数形结合',
      items: [
        { label: '原价', value: input.price, valueText: formatMoney(input.price), color: '#9aa5b1' },
        { label: '直接打折', value: r.discountPrice, valueText: formatMoney(r.discountPrice), color: '#7fa9e0' },
        ...(r.reductionPrice !== null ? [{ label: '满减', value: r.reductionPrice, valueText: formatMoney(r.reductionPrice), color: '#e8b84a' }] : []),
        { label: '最优到手', value: r.best, valueText: formatMoney(r.best), color: '#4fb3a4' },
      ],
      unit: ' 元',
    }],
    summary,
    notes: [
      '「8 折」输入 8，即按原价的 80% 成交。',
      '满减按「原价是否达标」与「折后价是否达标」分别判断，叠加时先折后减。',
      '实际大促规则（预售、跨店满减、优惠券）更复杂，此处为简化对比。',
    ],
  };
}

export const discountCalculator: CalculatorModule<Input> = {
  id: 'discount',
  name: '打折计算器',
  category: 'daily',
  description: '折扣价、满减与叠加方案对比，找出最优到手价',
  fields: [
    { key: 'price', label: '商品原价', type: 'number', unit: '元', min: 0.01, max: 1e7, step: 'any', placeholder: '例如 1000' },
    { key: 'discount', label: '折扣', type: 'number', unit: '折', min: 0.1, max: 9.99, step: 0.1, placeholder: '8 折填 8' },
    { key: 'full', label: '满减门槛', type: 'number', unit: '元', min: 0, max: 1e7, step: 1, placeholder: '满 1000 减 100 → 填 1000', help: '没有满减活动填 0' },
    { key: 'cut', label: '满减金额', type: 'number', unit: '元', min: 0, max: 1e7, step: 1, placeholder: '满 1000 减 100 → 填 100' },
  ],
  schema,
  defaults: { price: 1000, discount: 8, full: 1000, cut: 100 },
  calculate: buildResult,
};
