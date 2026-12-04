import { z } from 'zod';
import { round2 } from '../../core/format';
import type { CalculatorModule, CalculationResult, FieldDef } from '../../core/types';

const SHAPES = ['square', 'rectangle', 'triangle', 'parallelogram', 'trapezoid', 'circle', 'cube', 'cuboid', 'cylinder', 'cone', 'sphere'] as const;
const schema = z.object({
  shape: z.enum(SHAPES),
  a: z.number().min(0).max(1e6),
  b: z.number().min(0).max(1e6),
  c: z.number().min(0).max(1e6),
  h: z.number().min(0).max(1e6),
  r: z.number().min(0).max(1e6),
});
type Input = z.infer<typeof schema>;

const num = (key: keyof Omit<Input, 'shape'>, label: string): FieldDef => ({
  key, label, type: 'number', min: 0, max: 1e6, step: 'any',
});

const SHAPE_META: Record<Input['shape'], { label: string; fields: FieldDef[]; formula: string }> = {
  square: { label: '正方形', fields: [num('a', '边长')], formula: 'S = a²' },
  rectangle: { label: '长方形', fields: [num('a', '长'), num('b', '宽')], formula: 'S = a × b' },
  triangle: { label: '三角形', fields: [num('a', '底'), num('h', '高')], formula: 'S = a × h ÷ 2' },
  parallelogram: { label: '平行四边形', fields: [num('a', '底'), num('h', '高')], formula: 'S = a × h' },
  trapezoid: { label: '梯形', fields: [num('a', '上底'), num('b', '下底'), num('h', '高')], formula: 'S = (a + b) × h ÷ 2' },
  circle: { label: '圆', fields: [num('r', '半径')], formula: 'S = π r²' },
  cube: { label: '正方体', fields: [num('a', '棱长')], formula: 'V = a³，S = 6a²' },
  cuboid: { label: '长方体', fields: [num('a', '长'), num('b', '宽'), num('c', '高')], formula: 'V = abc，S = 2(ab + bc + ca)' },
  cylinder: { label: '圆柱', fields: [num('r', '底面半径'), num('h', '高')], formula: 'V = π r² h，S = 2πr² + 2πrh' },
  cone: { label: '圆锥', fields: [num('r', '底面半径'), num('h', '高')], formula: 'V = π r² h ÷ 3' },
  sphere: { label: '球', fields: [num('r', '半径')], formula: 'V = 4π r³ ÷ 3，S = 4π r²' },
};

const PI = Math.PI;

export function calculateGeometry(input: Input): CalculationResult {
  const { a, b, c, h, r } = input;
  let area = 0;
  let volume = 0;
  let surface = 0;

  switch (input.shape) {
    case 'square': area = a * a; break;
    case 'rectangle': area = a * b; break;
    case 'triangle': area = a * h / 2; break;
    case 'parallelogram': area = a * h; break;
    case 'trapezoid': area = (a + b) * h / 2; break;
    case 'circle': area = PI * r * r; break;
    case 'cube': volume = a ** 3; surface = 6 * a * a; break;
    case 'cuboid': volume = a * b * c; surface = 2 * (a * b + b * c + c * a); break;
    case 'cylinder': volume = PI * r * r * h; surface = 2 * PI * r * r + 2 * PI * r * h; break;
    case 'cone': volume = PI * r * r * h / 3; surface = PI * r * r + PI * r * Math.sqrt(r * r + h * h); break;
    case 'sphere': volume = 4 * PI * r ** 3 / 3; surface = 4 * PI * r * r; break;
  }

  const is3D = ['cube', 'cuboid', 'cylinder', 'cone', 'sphere'].includes(input.shape);
  const summary = is3D
    ? [
        { label: '体积', value: round2(volume).toLocaleString('zh-CN'), hint: '立方单位', emphasis: true },
        { label: '表面积', value: round2(surface).toLocaleString('zh-CN'), hint: '平方单位' },
        { label: '图形', value: SHAPE_META[input.shape].label },
      ]
    : [
        { label: '面积', value: round2(area).toLocaleString('zh-CN'), hint: '平方单位', emphasis: true },
        { label: '图形', value: SHAPE_META[input.shape].label },
      ];

  return {
    formula: SHAPE_META[input.shape].formula,
    substituted: (() => {
      const dims = ['a', 'b', 'c', 'h', 'r'].map((key) => ({ key, v: input[key as keyof typeof input] })).filter((d) => typeof d.v === 'number');
      return `${SHAPE_META[input.shape].formula}　代入：${dims.map((d) => `${d.key}=${d.v}`).join('，')}`;
    })(),
    steps: [
      { label: '确定图形与公式', expression: SHAPE_META[input.shape].label, result: SHAPE_META[input.shape].formula },
      is3D
        ? { label: '计算体积', expression: SHAPE_META[input.shape].formula.split('，')[0], result: `${round2(volume)} 立方单位` }
        : { label: '计算面积', expression: SHAPE_META[input.shape].formula, result: `${round2(area)} 平方单位` },
      is3D
        ? { label: '计算表面积', expression: SHAPE_META[input.shape].formula.split('，')[1] ?? '表面积公式', result: `${round2(surface)} 平方单位` }
        : { label: '取近似值', expression: `π ≈ ${round2(PI)}`, result: `${round2(area)} 平方单位` },
    ],
    diagrams: [(() => {
      const dims: Record<string, number> = {};
      for (const key of ['a', 'b', 'c', 'h', 'r']) {
        const v = input[key as keyof typeof input];
        if (typeof v === 'number') dims[key] = v;
      }
      const shapeMap: Record<string, 'square' | 'rectangle' | 'triangle' | 'trapezoid' | 'circle' | 'cube' | 'cuboid' | 'cylinder' | 'cone' | 'sphere'> = {
        square: 'square', rectangle: 'rectangle', triangle: 'triangle', parallelogram: 'rectangle',
        trapezoid: 'trapezoid', circle: 'circle', cube: 'cube', cuboid: 'cuboid',
        cylinder: 'cylinder', cone: 'cone', sphere: 'sphere',
      };
      return {
        kind: 'shape' as const,
        title: `${SHAPE_META[input.shape].label} · 数形结合`,
        shape: shapeMap[input.shape] ?? 'rectangle',
        dims,
        caption: is3D ? `体积 ${round2(volume)} · 表面积 ${round2(surface)}` : `面积 ${round2(area)}`,
      };
    })()],
    summary,
    notes: [
      `公式：${SHAPE_META[input.shape].formula}（π 取 ${round2(PI)}）。`,
      '人教版数学教材常见平面图形与立体图形公式；面积单位为平方单位，体积单位为立方单位。',
      '圆锥表面积含底面，结果保留两位小数。',
    ],
  };
}

function resolveFields(values: Record<string, unknown>): FieldDef[] {
  const shape = (values.shape ?? 'rectangle') as Input['shape'];
  const meta = SHAPE_META[shape] ?? SHAPE_META.rectangle;
  return [
    {
      key: 'shape', label: '图形', type: 'select',
      options: Object.entries(SHAPE_META).map(([value, item]) => ({ value, label: item.label })),
    },
    ...meta.fields,
  ];
}

export const geometryCalculator: CalculatorModule<Input> = {
  id: 'geometry',
  name: '面积与体积',
  category: 'math',
  description: '人教版常见平面图形面积与立体图形体积、表面积',
  fields: resolveFields,
  schema,
  defaults: { shape: 'rectangle', a: 8, b: 5, c: 4, h: 6, r: 3 },
  calculate: calculateGeometry,
};
