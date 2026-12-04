import { z } from 'zod';
import { formatNumber, round2 } from '../../core/format';
import type { CalculatorModule, CalculationResult, FieldDef } from '../../core/types';

const FORMULAS = [
  'uniform-motion', 'accelerated-motion', 'velocity', 'newton', 'gravity',
  'work', 'power', 'kinetic', 'potential', 'density', 'pressure',
  'ohm', 'electric-power', 'heat',
] as const;

const schema = z.object({
  formula: z.enum(FORMULAS),
  a: z.number().min(-1e6).max(1e6),
  b: z.number().min(-1e6).max(1e6),
  c: z.number().min(-1e6).max(1e6),
});
type Input = z.infer<typeof schema>;

interface FormulaDef {
  label: string;
  fields: FieldDef[];
  formula: string;
  calc: (a: number, b: number, c: number) => { value: number; label: string; unit: string; extra?: string[] };
}

const G = 9.8;

const DEFS: Record<Input['formula'], FormulaDef> = {
  'uniform-motion': {
    label: '匀速直线运动',
    fields: [{ key: 'a', label: '速度 v', type: 'number', step: 'any', unit: 'm/s' }, { key: 'b', label: '时间 t', type: 'number', min: 0, step: 'any', unit: 's' }],
    formula: 's = v × t',
    calc: (v, t) => ({ value: v * t, label: '路程 s', unit: 'm' }),
  },
  'accelerated-motion': {
    label: '匀变速直线运动',
    fields: [
      { key: 'a', label: '初速度 v₀', type: 'number', step: 'any', unit: 'm/s' },
      { key: 'b', label: '加速度 a', type: 'number', step: 'any', unit: 'm/s²' },
      { key: 'c', label: '时间 t', type: 'number', min: 0, step: 'any', unit: 's' },
    ],
    formula: 's = v₀t + at²/2，v = v₀ + at',
    calc: (v0, acc, t) => ({ value: v0 * t + acc * t * t / 2, label: '位移 s', unit: 'm', extra: [`末速度 v = ${round2(v0 + acc * t)} m/s`] }),
  },
  velocity: {
    label: '速度定义式',
    fields: [{ key: 'a', label: '路程 s', type: 'number', min: 0, step: 'any', unit: 'm' }, { key: 'b', label: '时间 t', type: 'number', min: 0.000001, step: 'any', unit: 's' }],
    formula: 'v = s ÷ t',
    calc: (s, t) => ({ value: s / t, label: '速度 v', unit: 'm/s' }),
  },
  newton: {
    label: '牛顿第二定律',
    fields: [{ key: 'a', label: '质量 m', type: 'number', min: 0, step: 'any', unit: 'kg' }, { key: 'b', label: '加速度 a', type: 'number', step: 'any', unit: 'm/s²' }],
    formula: 'F = m × a',
    calc: (m, acc) => ({ value: m * acc, label: '合力 F', unit: 'N' }),
  },
  gravity: {
    label: '重力',
    fields: [{ key: 'a', label: '质量 m', type: 'number', min: 0, step: 'any', unit: 'kg' }],
    formula: 'G = m × g（g ≈ 9.8 N/kg）',
    calc: (m) => ({ value: m * G, label: '重力 G', unit: 'N' }),
  },
  work: {
    label: '功',
    fields: [{ key: 'a', label: '力 F', type: 'number', step: 'any', unit: 'N' }, { key: 'b', label: '位移 s', type: 'number', step: 'any', unit: 'm' }],
    formula: 'W = F × s',
    calc: (f, s) => ({ value: f * s, label: '功 W', unit: 'J' }),
  },
  power: {
    label: '功率',
    fields: [{ key: 'a', label: '功 W', type: 'number', step: 'any', unit: 'J' }, { key: 'b', label: '时间 t', type: 'number', min: 0.000001, step: 'any', unit: 's' }],
    formula: 'P = W ÷ t',
    calc: (w, t) => ({ value: w / t, label: '功率 P', unit: 'W' }),
  },
  kinetic: {
    label: '动能',
    fields: [{ key: 'a', label: '质量 m', type: 'number', min: 0, step: 'any', unit: 'kg' }, { key: 'b', label: '速度 v', type: 'number', step: 'any', unit: 'm/s' }],
    formula: 'Eₖ = mv² ÷ 2',
    calc: (m, v) => ({ value: m * v * v / 2, label: '动能 Eₖ', unit: 'J' }),
  },
  potential: {
    label: '重力势能',
    fields: [{ key: 'a', label: '质量 m', type: 'number', min: 0, step: 'any', unit: 'kg' }, { key: 'b', label: '高度 h', type: 'number', step: 'any', unit: 'm' }],
    formula: 'Eₚ = mgh（g ≈ 9.8 N/kg）',
    calc: (m, h) => ({ value: m * G * h, label: '重力势能 Eₚ', unit: 'J' }),
  },
  density: {
    label: '密度',
    fields: [{ key: 'a', label: '质量 m', type: 'number', min: 0, step: 'any', unit: 'kg' }, { key: 'b', label: '体积 V', type: 'number', min: 0.000001, step: 'any', unit: 'm³' }],
    formula: 'ρ = m ÷ V',
    calc: (m, v) => ({ value: m / v, label: '密度 ρ', unit: 'kg/m³' }),
  },
  pressure: {
    label: '压强',
    fields: [{ key: 'a', label: '压力 F', type: 'number', min: 0, step: 'any', unit: 'N' }, { key: 'b', label: '受力面积 S', type: 'number', min: 0.000001, step: 'any', unit: 'm²' }],
    formula: 'p = F ÷ S',
    calc: (f, s) => ({ value: f / s, label: '压强 p', unit: 'Pa' }),
  },
  ohm: {
    label: '欧姆定律',
    fields: [{ key: 'a', label: '电流 I', type: 'number', step: 'any', unit: 'A' }, { key: 'b', label: '电阻 R', type: 'number', min: 0, step: 'any', unit: 'Ω' }],
    formula: 'U = I × R',
    calc: (i, r) => ({ value: i * r, label: '电压 U', unit: 'V' }),
  },
  'electric-power': {
    label: '电功率',
    fields: [{ key: 'a', label: '电压 U', type: 'number', step: 'any', unit: 'V' }, { key: 'b', label: '电流 I', type: 'number', step: 'any', unit: 'A' }],
    formula: 'P = U × I',
    calc: (u, i) => ({ value: u * i, label: '电功率 P', unit: 'W' }),
  },
  heat: {
    label: '比热容热量',
    fields: [
      { key: 'a', label: '比热容 c', type: 'number', min: 0, step: 'any', unit: 'J/(kg·℃)' },
      { key: 'b', label: '质量 m', type: 'number', min: 0, step: 'any', unit: 'kg' },
      { key: 'c', label: '温差 Δt', type: 'number', step: 'any', unit: '℃' },
    ],
    formula: 'Q = c × m × Δt',
    calc: (specific, m, delta) => ({ value: specific * m * delta, label: '热量 Q', unit: 'J' }),
  },
};

export function calculatePhysics(input: Input): CalculationResult {
  const def = DEFS[input.formula];
  const result = def.calc(input.a, input.b, input.c);
  return {
    formula: def.formula,
    substituted: (() => {
      const parts = [input.a, input.b, input.c].filter((v) => typeof v === 'number' && !Number.isNaN(v));
      return `${def.formula}　代入：${parts.join('，')}`;
    })(),
    steps: [
      { label: '选用公式', expression: def.label, result: def.formula },
      { label: '代入已知量', expression: `a=${input.a}${input.b != null ? `，b=${input.b}` : ''}${input.c != null ? `，c=${input.c}` : ''}`, result: `SI 单位制` },
      { label: '计算结果', expression: def.formula, result: `${formatNumber(round2(result.value), 4)} ${result.unit}` },
    ],
    summary: [
      { label: result.label, value: `${formatNumber(round2(result.value), 4)} ${result.unit}`, emphasis: true },
      { label: '所用公式', value: def.formula },
      { label: '公式名称', value: def.label },
      ...(result.extra ?? []).map((text) => ({ label: '关联结果', value: text })),
    ],
    notes: [
      `${def.label}：${def.formula}。`,
      '人教版中学物理常见公式，采用国际单位制（SI）。',
      'g 取 9.8 N/kg；结果保留四位小数。',
    ],
  };
}

function resolveFields(values: Record<string, unknown>): FieldDef[] {
  const formula = (values.formula ?? 'uniform-motion') as Input['formula'];
  const def = DEFS[formula] ?? DEFS['uniform-motion'];
  return [
    {
      key: 'formula', label: '公式', type: 'select',
      options: Object.entries(DEFS).map(([value, item]) => ({ value, label: item.label })),
    },
    ...def.fields,
  ];
}

export const physicsCalculator: CalculatorModule<Input> = {
  id: 'physics',
  name: '中学物理公式',
  category: 'math',
  description: '运动学、力学、能量、电学、热学常见公式，切换公式自动换字段',
  fields: resolveFields,
  schema,
  defaults: { formula: 'uniform-motion', a: 10, b: 5, c: 2 },
  calculate: calculatePhysics,
};
