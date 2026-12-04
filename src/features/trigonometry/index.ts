import { z } from 'zod';
import { round2 } from '../../core/format';
import type { CalculatorModule, CalculationResult } from '../../core/types';

const schema = z.object({
  unit: z.enum(['degree', 'radian']),
  angle: z.number().min(-100000).max(100000),
});
type Input = z.infer<typeof schema>;

function readable(value: number): string {
  if (!Number.isFinite(value)) return '无定义';
  if (Math.abs(value) < 1e-10) return '0';
  if (Math.abs(value - Math.round(value)) < 1e-10) return String(Math.round(value));
  return String(round2(value));
}

const SPECIAL_ANGLES = [0, 30, 45, 60, 90, 120, 135, 150, 180, 270, 360];

export function calculateTrigonometry(input: Input): CalculationResult {
  const rad = input.unit === 'degree' ? input.angle * Math.PI / 180 : input.angle;
  const sin = Math.sin(rad);
  const cos = Math.cos(rad);
  const isUndefined = Math.abs(sin) < 1e-10 || Math.abs(cos) < 1e-10;
  const tan = isUndefined && Math.abs(cos) < 1e-10 ? NaN : Math.tan(rad);
  const csc = Math.abs(sin) < 1e-10 ? NaN : 1 / sin;
  const sec = Math.abs(cos) < 1e-10 ? NaN : 1 / cos;
  const cot = Math.abs(sin) < 1e-10 ? NaN : cos / sin;

  const normalizedDeg = ((input.unit === 'radian' ? rad * 180 / Math.PI : input.angle) % 360 + 360) % 360;
  const special = SPECIAL_ANGLES.find((deg) => Math.abs(normalizedDeg - deg) < 1e-8 || Math.abs(normalizedDeg - deg - 360) < 1e-8);

  const tableRows = SPECIAL_ANGLES.map((deg) => {
    const r = deg * Math.PI / 180;
    const s = Math.sin(r), c = Math.cos(r), t = Math.tan(r);
    return [`${deg}°`, readable(s), readable(c), Number.isFinite(t) ? readable(t) : '无定义'];
  });

  return {
    formula: 'sin = 对边÷斜边，cos = 邻边÷斜边，tan = 对边÷邻边；弧度 = 角度 × π ÷ 180',
    substituted: `θ = ${input.angle}${input.unit === 'degree' ? '°' : ' rad'} → ${Number(rad.toFixed(6))} rad`,
    steps: [
      { label: '换算弧度', expression: input.unit === 'degree' ? `${input.angle} × π ÷ 180` : `已是弧度 ${input.angle}`, result: `${Number(rad.toFixed(6))} rad` },
      { label: '计算 sin', expression: `sin(${Number(rad.toFixed(4))})`, result: readable(sin) },
      { label: '计算 cos', expression: `cos(${Number(rad.toFixed(4))})`, result: readable(cos) },
      { label: '计算 tan', expression: 'sin ÷ cos', result: readable(tan) },
    ],
    summary: [
      { label: 'sin', value: readable(sin), emphasis: true, hint: '对边 ÷ 斜边' },
      { label: 'cos', value: readable(cos), hint: '邻边 ÷ 斜边' },
      { label: 'tan', value: readable(tan), hint: '对边 ÷ 邻边' },
      { label: 'cot', value: readable(cot) },
      { label: 'sec', value: readable(sec) },
      { label: 'csc', value: readable(csc) },
    ],
    table: {
      title: `常用特殊角（当前 ${input.unit === 'degree' ? input.angle + '°' : input.angle + ' rad'}，标准化 ${round2(normalizedDeg)}°${special !== undefined ? ` · 特殊角 ${special}°` : ''}）`,
      columns: ['角度', 'sin', 'cos', 'tan'],
      rows: tableRows,
    },
    notes: [
      '输入角度或弧度，自动换算；tan 在 90°、270° 等位置无定义。',
      '人教版高中数学三角函数：sin²θ + cos²θ = 1，tanθ = sinθ ÷ cosθ。',
      '数值保留两位小数，0 与整数直接显示。',
    ],
  };
}

export const trigonometryCalculator: CalculatorModule<Input> = {
  id: 'trigonometry',
  name: '三角函数',
  category: 'math',
  description: '角度或弧度求 sin/cos/tan 等六个三角函数，附特殊角表',
  fields: [
    { key: 'unit', label: '输入单位', type: 'select', options: [{ label: '角度 (°)', value: 'degree' }, { label: '弧度 (rad)', value: 'radian' }] },
    { key: 'angle', label: '角度值', type: 'number', step: 'any', placeholder: '如 45 或 0.785' },
  ],
  schema,
  defaults: { unit: 'degree', angle: 45 },
  calculate: calculateTrigonometry,
};
