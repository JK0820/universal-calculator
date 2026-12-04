import { z } from 'zod';
import { formatMoney, round2 } from '../../core/format';
import type { CalculatorModule, CalculationResult, FieldDef } from '../../core/types';

const schema = z.object({
  mode: z.enum(['of', 'isWhat', 'change']),
  x: z.number().min(-1e15).max(1e15),
  y: z.number().min(-1e15).max(1e15),
});

type Input = z.infer<typeof schema>;

export function calculatePercent(input: Input) {
  if (input.mode === 'of') {
    const value = (input.x / 100) * input.y;
    return {
      headline: `${input.x}% × ${formatMoney(input.y)} = ${formatMoney(round2(value))}`,
      main: round2(value),
      rest: round2(input.y - value),
      percent: null as number | null,
      changeRate: null as number | null,
    };
  }
  if (input.mode === 'isWhat') {
    if (input.y === 0) throw new Error('分母不能为 0');
    const percent = (input.x / input.y) * 100;
    return {
      headline: `${formatMoney(input.x)} ÷ ${formatMoney(input.y)} = ${percent.toFixed(2)}%`,
      main: round2(percent),
      rest: round2(100 - percent),
      percent,
      changeRate: null,
    };
  }
  if (input.x === 0) throw new Error('原值不能为 0');
  const changeRate = ((input.y - input.x) / Math.abs(input.x)) * 100;
  return {
    headline: `${formatMoney(input.x)} → ${formatMoney(input.y)}，变化 ${changeRate >= 0 ? '+' : ''}${changeRate.toFixed(2)}%`,
    main: round2(changeRate),
    rest: round2(input.y - input.x),
    percent: null,
    changeRate,
  };
}

const resolveFields = (values: Record<string, unknown>): FieldDef[] => {
  const mode = String(values.mode ?? 'of');
  const modeField: FieldDef = {
    key: 'mode',
    label: '计算模式',
    type: 'select',
    options: [
      { label: '一个数的百分之几', value: 'of' },
      { label: '一个数是另一个数的几%', value: 'isWhat' },
      { label: '增减百分比变化', value: 'change' },
    ],
  };
  if (mode === 'of') {
    return [
      modeField,
      { key: 'x', label: '百分比', type: 'number', unit: '%', min: -1e9, max: 1e9, step: 'any', placeholder: '例如 20' },
      { key: 'y', label: '基数', type: 'number', unit: '', min: -1e12, max: 1e12, step: 'any', placeholder: '例如 150' },
    ];
  }
  if (mode === 'isWhat') {
    return [
      modeField,
      { key: 'x', label: '分子数值', type: 'number', min: -1e12, max: 1e12, step: 'any', placeholder: '例如 30' },
      { key: 'y', label: '分母数值', type: 'number', min: -1e12, max: 1e12, step: 'any', placeholder: '例如 150', help: '不能为 0' },
    ];
  }
  return [
    modeField,
    { key: 'x', label: '原值', type: 'number', min: -1e12, max: 1e12, step: 'any', placeholder: '变化前的值', help: '不能为 0' },
    { key: 'y', label: '新值', type: 'number', min: -1e12, max: 1e12, step: 'any', placeholder: '变化后的值' },
  ];
};

function buildResult(input: Input): CalculationResult {
  const r = calculatePercent(input);
  const summary: CalculationResult['summary'] = [
    { label: '计算结果', value: String(r.main), hint: r.headline, emphasis: true },
  ];
  if (input.mode === 'of') {
    summary.push({ label: '剩余部分', value: String(r.rest) });
  } else if (input.mode === 'isWhat') {
    summary.push({ label: '占比之外的部分', value: `${r.rest}%` });
  } else {
    summary.push({
      label: '增减方向',
      value: (r.changeRate ?? 0) >= 0 ? '增加' : '减少',
      hint: `绝对增减 ${formatMoney(Math.abs(r.rest))}`,
    });
  }
  return {
    formula: input.mode === 'of'
      ? '结果 = X × P%'
      : input.mode === 'isWhat'
        ? 'P = X ÷ Y × 100%'
        : '变化率 = (新值 − 原值) ÷ |原值| × 100%',
    substituted: input.mode === 'of'
      ? `${input.x} × ${input.y}%`
      : input.mode === 'isWhat'
        ? `${input.x} ÷ ${input.y} × 100%`
        : `(${input.y} − ${input.x}) ÷ |${input.x}| × 100%`,
    steps: [
      { label: '识别计算模式', expression: input.mode === 'of' ? '求百分之几' : input.mode === 'isWhat' ? '求占比' : '求增减变化', result: r.headline },
      { label: '代入公式', expression: '按所选模式计算', result: String(r.main) },
    ],
    summary,
    notes: [
      '涨跌幅 =（新值 − 原值）÷ |原值| × 100%，原值为负时方向会反转，请留意。',
      '商场「先提价再打折」可用「变化」模式连续验算。',
    ],
  };
}

export const percentCalculator: CalculatorModule<Input> = {
  id: 'percent',
  name: '百分比计算器',
  category: 'utility',
  description: '求百分之几、占比与增减百分比变化三种模式',
  fields: resolveFields,
  schema,
  defaults: { mode: 'of', x: 20, y: 150 },
  calculate: buildResult,
};
