import { z } from 'zod';
import { formatMoney, round2 } from '../../../core/format';
import type { CalculatorModule, CalculationResult, FieldDef } from '../../../core/types';

const schema = z.object({
  category: z.enum(['length', 'weight', 'area', 'volume', 'temperature']),
  value: z.number(),
  from: z.string().min(1),
  to: z.string().min(1),
});

type Input = z.infer<typeof schema>;

interface UnitDef {
  label: string;
  value: string;
  factor?: number;
}

const UNITS: Record<Exclude<Input['category'], 'temperature'>, { label: string; units: UnitDef[] }> = {
  length: {
    label: '长度',
    units: [
      { label: '毫米', value: 'mm', factor: 0.001 },
      { label: '厘米', value: 'cm', factor: 0.01 },
      { label: '米', value: 'm', factor: 1 },
      { label: '公里', value: 'km', factor: 1000 },
      { label: '英寸', value: 'in', factor: 0.0254 },
      { label: '英尺', value: 'ft', factor: 0.3048 },
      { label: '英里', value: 'mi', factor: 1609.344 },
    ],
  },
  weight: {
    label: '重量',
    units: [
      { label: '毫克', value: 'mg', factor: 0.000001 },
      { label: '克', value: 'g', factor: 0.001 },
      { label: '千克', value: 'kg', factor: 1 },
      { label: '吨', value: 't', factor: 1000 },
      { label: '盎司', value: 'oz', factor: 0.0283495 },
      { label: '磅', value: 'lb', factor: 0.453592 },
    ],
  },
  area: {
    label: '面积',
    units: [
      { label: '平方厘米', value: 'cm2', factor: 0.0001 },
      { label: '平方米', value: 'm2', factor: 1 },
      { label: '公顷', value: 'ha', factor: 10000 },
      { label: '平方公里', value: 'km2', factor: 1000000 },
      { label: '平方英尺', value: 'ft2', factor: 0.092903 },
    ],
  },
  volume: {
    label: '体积',
    units: [
      { label: '毫升', value: 'ml', factor: 0.001 },
      { label: '升', value: 'l', factor: 1 },
      { label: '立方米', value: 'm3', factor: 1000 },
      { label: '加仑（美）', value: 'gal', factor: 3.785412 },
    ],
  },
};

const TEMPERATURE_UNITS: UnitDef[] = [
  { label: '摄氏度', value: 'c' },
  { label: '华氏度', value: 'f' },
  { label: '开尔文', value: 'k' },
];

function toCelsius(value: number, unit: string): number {
  if (unit === 'f') return (value - 32) * (5 / 9);
  if (unit === 'k') return value - 273.15;
  return value;
}

function fromCelsius(value: number, unit: string): number {
  if (unit === 'f') return value * (9 / 5) + 32;
  if (unit === 'k') return value + 273.15;
  return value;
}

function findUnit(category: string, code: string): UnitDef | undefined {
  if (category === 'temperature') {
    return TEMPERATURE_UNITS.find((unit) => unit.value === code);
  }
  const group = UNITS[category as keyof typeof UNITS];
  return group?.units.find((unit) => unit.value === code);
}

function buildResult(input: Input): CalculationResult {
  const source = findUnit(input.category, input.from);
  const target = findUnit(input.category, input.to);
  if (!source || !target) {
    throw new Error('请选择有效的源单位与目标单位');
  }

  let converted: number;
  if (input.category === 'temperature') {
    converted = fromCelsius(toCelsius(input.value, input.from), input.to);
  } else {
    converted = (input.value * (source.factor ?? 1)) / (target.factor ?? 1);
  }

  return {
    formula: '换算值 = 输入值 × (原单位系数 ÷ 目标单位系数)；温度按摄氏度中转',
    substituted: `${input.value} ${source.label} → ${target.label}，系数比 ${Number(((source.factor ?? 1) / (target.factor ?? 1)).toFixed(6))}`,
    steps: [
      { label: '查找单位系数', expression: `${source.label} 系数 ${source.factor ?? 1}，${target.label} 系数 ${target.factor ?? 1}`, result: '同量纲系数' },
      { label: '计算换算值', expression: `${input.value} × ${Number(((source.factor ?? 1) / (target.factor ?? 1)).toFixed(6))}`, result: `${formatMoney(round2(converted), 6)} ${target.label}` },
    ],
    summary: [
      {
        label: '换算结果',
        value: `${formatMoney(round2(converted), 6)} ${target.label}`,
        emphasis: true,
      },
      { label: '输入值', value: `${formatMoney(input.value, 6)} ${source.label}` },
    ],
    notes: ['长度、重量、面积、体积按国际单位制换算；温度按摄氏度中转。'],
  };
}

function resolveFields(values: Record<string, unknown>): FieldDef[] {
  const category = String(values.category ?? 'length');
  const options = category === 'temperature'
    ? TEMPERATURE_UNITS.map((unit) => ({ label: unit.label, value: unit.value }))
    : (UNITS[category as keyof typeof UNITS]?.units ?? []).map((unit) => ({ label: unit.label, value: unit.value }));

  return [
    {
      key: 'category',
      label: '换算类型',
      type: 'select',
      options: [
        { label: '长度', value: 'length' },
        { label: '重量', value: 'weight' },
        { label: '面积', value: 'area' },
        { label: '体积', value: 'volume' },
        { label: '温度', value: 'temperature' },
      ],
    },
    { key: 'value', label: '输入数值', type: 'number', step: 'any', placeholder: '请输入数值' },
    { key: 'from', label: '源单位', type: 'select', options },
    { key: 'to', label: '目标单位', type: 'select', options },
  ];
}

export const unitConverterCalculator: CalculatorModule<Input> = {
  id: 'unit-converter',
  name: '单位换算器',
  category: 'utility',
  description: '长度、重量、面积、体积与温度互转，切换类型自动更新单位',
  fields: resolveFields,
  schema,
  defaults: { category: 'length', value: 1, from: 'km', to: 'mi' },
  calculate: buildResult,
};
