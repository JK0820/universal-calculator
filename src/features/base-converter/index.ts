import { z } from 'zod';
import type { CalculatorModule, CalculationResult } from '../../core/types';

const RADIX_OPTIONS = [
  { label: '二进制 (2)', value: '2' },
  { label: '八进制 (8)', value: '8' },
  { label: '十进制 (10)', value: '10' },
  { label: '十六进制 (16)', value: '16' },
];

const schema = z.object({
  value: z.string().min(1, '请输入数值'),
  from: z.enum(['2', '8', '10', '16']),
  to: z.enum(['2', '8', '10', '16']),
});

type Input = z.infer<typeof schema>;

export function convertBase(input: Input) {
  const parsed = parseInt(input.value.trim(), Number(input.from));
  if (!Number.isFinite(parsed)) {
    throw new Error(`「${input.value}」不是有效的 ${input.from} 进制数`);
  }
  return {
    parsed,
    result: parsed.toString(Number(input.to)).toUpperCase(),
  };
}

function buildResult(input: Input): CalculationResult {
  const { parsed, result } = convertBase(input);
  return {
    formula: '进制转换：先转十进制（按权展开求和），再除目标进制取余倒排',
    substituted: `${input.value}（${input.from} 进制）→ ${input.to} 进制`,
    steps: [
      { label: '按权展开转十进制', expression: `${input.value}（${input.from} 进制）各位 × 权重求和`, result: '十进制中间值' },
      { label: '除目标进制取余', expression: `十进制 ÷ ${input.to} 取余倒排`, result: '目标进制结果' },
    ],
    summary: [
      { label: '转换结果', value: result, hint: `${input.to} 进制`, emphasis: true },
      { label: '十进制值', value: String(parsed) },
      { label: '源进制', value: `${input.from} 进制` },
      { label: '目标进制', value: `${input.to} 进制` },
    ],
    table: {
      title: '各进制对照',
      columns: ['进制', '表示'],
      rows: [
        ['二进制', parsed.toString(2)],
        ['八进制', parsed.toString(8)],
        ['十进制', parsed.toString(10)],
        ['十六进制', parsed.toString(16).toUpperCase()],
      ],
    },
    notes: [
      '仅支持非负整数，超出安全整数范围时可能丢失精度。',
      '十六进制输入不需要 0x 前缀，字母不区分大小写。',
    ],
  };
}

export const baseConverterCalculator: CalculatorModule<Input> = {
  id: 'base-converter',
  name: '进制转换器',
  category: 'utility',
  description: '二进制、八进制、十进制与十六进制互转',
  fields: [
    { key: 'value', label: '输入数值', type: 'text', placeholder: '例如 FF 或 1010' },
    { key: 'from', label: '源进制', type: 'select', options: RADIX_OPTIONS },
    { key: 'to', label: '目标进制', type: 'select', options: RADIX_OPTIONS },
  ],
  schema,
  defaults: { value: 'FF', from: '16', to: '10' },
  calculate: buildResult,
};
