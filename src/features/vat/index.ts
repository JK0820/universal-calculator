import { z } from 'zod';
import { formatMoney, round2 } from '../../core/format';
import type { CalculatorModule, CalculationResult } from '../../core/types';

const schema = z.object({
  amount: z.number().min(0.01).max(1e9),
  rate: z.enum(['13', '9', '6', '3', '1']),
  mode: z.enum(['including', 'excluding']),
});

type Input = z.infer<typeof schema>;

const RATE_LABELS: Record<Input['rate'], string> = {
  '13': '13%（一般货物销售）',
  '9': '9%（交通运输、建筑、农产品等）',
  '6': '6%（现代服务、金融等）',
  '3': '3%（小规模纳税人）',
  '1': '1%（小规模纳税人优惠）',
};

export function calculateVat(input: Input) {
  const rate = Number(input.rate) / 100;
  let net: number;
  let tax: number;
  let gross: number;
  if (input.mode === 'including') {
    net = input.amount / (1 + rate);
    tax = input.amount - net;
    gross = input.amount;
  } else {
    net = input.amount;
    tax = input.amount * rate;
    gross = input.amount + tax;
  }
  return { net: round2(net), tax: round2(tax), gross: round2(gross), rate };
}

function buildResult(input: Input): CalculationResult {
  const { net, tax, gross } = calculateVat(input);
  return {
    formula: input.mode === 'including'
      ? '不含税价 = 含税价 ÷ (1 + 税率)；税额 = 含税价 − 不含税价'
      : '含税价 = 不含税价 × (1 + 税率)；税额 = 含税价 − 不含税价',
    substituted: input.mode === 'including'
      ? `不含税价 = ${input.amount} ÷ (1 + ${input.rate}%)`
      : `含税价 = ${input.amount} × (1 + ${input.rate}%)`,
    steps: input.mode === 'including'
      ? [
          { label: '换算不含税价', expression: `${input.amount} ÷ (1 + ${input.rate}%)`, result: `${formatMoney(net)} 元` },
          { label: '计算税额', expression: `${input.amount} − ${formatMoney(net)}`, result: `${formatMoney(tax)} 元` },
        ]
      : [
          { label: '计算含税价', expression: `${input.amount} × (1 + ${input.rate}%)`, result: `${formatMoney(gross)} 元` },
          { label: '计算税额', expression: `${formatMoney(gross)} − ${input.amount}`, result: `${formatMoney(tax)} 元` },
        ],
    summary: [
      { label: '价税合计', value: `${formatMoney(gross)} 元`, emphasis: true },
      { label: '不含税金额', value: `${formatMoney(net)} 元` },
      { label: '增值税额', value: `${formatMoney(tax)} 元`, hint: `税率 ${Number(input.rate)}%` },
    ],
    notes: [
      `适用税率：${RATE_LABELS[input.rate]}。`,
      input.mode === 'including'
        ? '含税价 ÷（1 + 税率）= 不含税价，差额为税额。'
        : '不含税价 ×（1 + 税率）= 含税价。',
      '常见场景：开发票核价、报销拆分税额、报价加税。',
    ],
  };
}

export const vatCalculator: CalculatorModule<Input> = {
  id: 'vat',
  name: '增值税计算器',
  category: 'finance',
  description: '含税价与不含税价互转，拆分增值税额',
  fields: [
    { key: 'amount', label: '金额', type: 'number', unit: '元', min: 0.01, max: 1e9, step: 'any', placeholder: '输入含税或不含税金额' },
    {
      key: 'rate',
      label: '税率',
      type: 'select',
      options: [
        { label: '13%（一般货物）', value: '13' },
        { label: '9%（交通/建筑等）', value: '9' },
        { label: '6%（服务类）', value: '6' },
        { label: '3%（小规模）', value: '3' },
        { label: '1%（小规模优惠）', value: '1' },
      ],
    },
    {
      key: 'mode',
      label: '计算方向',
      type: 'select',
      options: [
        { label: '含税价 → 拆出税额', value: 'including' },
        { label: '不含税价 → 加税', value: 'excluding' },
      ],
    },
  ],
  schema,
  defaults: { amount: 11300, rate: '13', mode: 'including' },
  calculate: buildResult,
};
