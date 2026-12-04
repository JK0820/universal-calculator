import { z } from 'zod';
import { formatNumber, formatMoney, round2 } from '../../core/format';
import type { CalculatorModule, CalculationResult, FieldDef } from '../../core/types';

const CURRENCIES = ['CNY', 'USD', 'EUR', 'JPY', 'GBP', 'HKD', 'KRW', 'AUD', 'CAD', 'SGD', 'THB'] as const;
const schema = z.object({
  amount: z.number().min(0).max(1e12),
  from: z.enum(CURRENCIES),
  to: z.enum(CURRENCIES),
  rate: z.number().min(0).max(1e9),
});
type Input = z.infer<typeof schema>;

const CURRENCY_LABELS: Record<Input['from'], string> = {
  CNY: '人民币 CNY', USD: '美元 USD', EUR: '欧元 EUR', JPY: '日元 JPY',
  GBP: '英镑 GBP', HKD: '港币 HKD', KRW: '韩元 KRW', AUD: '澳元 AUD',
  CAD: '加元 CAD', SGD: '新加坡元 SGD', THB: '泰铢 THB',
};

// 参考汇率：1 单位外币 ≈ 多少人民币（仅用于默认展示，非实时数据）
const TO_CNY: Record<Input['from'], number> = {
  CNY: 1, USD: 7.25, EUR: 7.85, JPY: 0.048, GBP: 9.2,
  HKD: 0.93, KRW: 0.0053, AUD: 4.75, CAD: 5.2, SGD: 5.4, THB: 0.21,
};

export function referenceRate(from: Input['from'], to: Input['to']): number {
  return TO_CNY[from] / TO_CNY[to];
}

export function calculateExchangeRate(input: Input): CalculationResult {
  const converted = input.amount * input.rate;
  const reverse = input.rate === 0 ? 0 : 1 / input.rate;
  const ref = referenceRate(input.from, input.to);
  const isReference = Math.abs(input.rate - ref) < 1e-9;

  return {
    formula: '目标金额 = 原金额 × 汇率（1 单位原币 = 汇率 × 目标币）',
    substituted: `${input.amount} ${input.from} × ${input.rate} = ? ${input.to}`,
    steps: [
      { label: '确认汇率', expression: `1 ${input.from} = ${input.rate} ${input.to}`, result: `汇率 ${input.rate}` },
      { label: '换算金额', expression: `${input.amount} × ${input.rate}`, result: `${formatMoney(Number(input.amount) * Number(input.rate))} ${input.to}` },
      { label: '反向参考', expression: `1 ${input.to} = ${Number((1 / Number(input.rate)).toFixed(4))} ${input.from}`, result: `逆汇率 ${Number((1 / Number(input.rate)).toFixed(4))}` },
    ],
    summary: [
      { label: '换算结果', value: `${formatNumber(round2(converted), 4)} ${input.to}`, emphasis: true },
      { label: '输入金额', value: `${formatNumber(input.amount, 2)} ${input.from}` },
      { label: '使用汇率', value: `1 ${input.from} = ${formatNumber(input.rate, 6)} ${input.to}`, hint: isReference ? '参考汇率' : '自定义汇率' },
      { label: '反向汇率', value: `1 ${input.to} = ${formatNumber(reverse, 6)} ${input.from}` },
      { label: '参考汇率', value: `1 ${input.from} ≈ ${formatNumber(ref, 6)} ${input.to}` },
    ],
    notes: [
      '内置汇率为常见币种对人民币的近似参考值，仅用于快速估算，不是实时牌价。',
      '实际换汇以银行或正规兑换机构实时买入/卖出价为准，通常存在买卖价差与手续费。',
      '可在「汇率」字段手动输入最新汇率覆盖参考值。',
    ],
  };
}

function resolveFields(values: Record<string, unknown>): FieldDef[] {
  const from = (values.from ?? 'USD') as Input['from'];
  const to = (values.to ?? 'CNY') as Input['to'];
  const options = Object.entries(CURRENCY_LABELS).map(([value, label]) => ({ value, label }));
  return [
    { key: 'amount', label: '金额', type: 'number', min: 0, step: 'any', placeholder: '请输入金额' },
    { key: 'from', label: '源币种', type: 'select', options },
    { key: 'to', label: '目标币种', type: 'select', options },
    { key: 'rate', label: '汇率', type: 'number', min: 0, step: 'any', help: `参考 1 ${from} ≈ ${formatNumber(referenceRate(from, to), 6)} ${to}，可手动修改` },
  ];
}

function defaultRate(): number {
  return round2(referenceRate('USD', 'CNY') * 1e6) / 1e6;
}

export const exchangeRateCalculator: CalculatorModule<Input> = {
  id: 'exchange-rate',
  name: '汇率换算',
  category: 'daily',
  description: '常见币种汇率换算，内置参考汇率且支持手动更新',
  fields: resolveFields,
  schema,
  defaults: { amount: 100, from: 'USD', to: 'CNY', rate: defaultRate() },
  calculate: calculateExchangeRate,
};
